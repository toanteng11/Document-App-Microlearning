import { Types, type FilterQuery } from "mongoose";
import { UserModel, type UserDocument, type UserModelFields, type UserRole } from "../../models/User.model";
import type { GraphQLContext } from "../../graphql/context";
import { ConflictError, NotFoundError } from "../../shared/errors";
import { auditService } from "../../services/audit.service";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import { revokeAllRefreshTokens } from "../auth/token.service";
import type {
  AdminUserFilterInput,
  AdminUserPaginationInput,
  UserListResult
} from "./admin-user.types";
import {
  normalizeAdminUserFilter,
  normalizeAdminUserPagination,
  normalizeUserObjectId,
  normalizeUserRoles
} from "./admin-user.validation";

type NormalizedPagination = ReturnType<typeof normalizeAdminUserPagination>;

function toPaginationInfo(total: number, pagination: NormalizedPagination) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages,
    hasNextPage: pagination.page < totalPages,
    hasPrevPage: pagination.page > 1
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function requireAdmin(context: GraphQLContext) {
  const user = requireAuth(context);
  requireRole(user, "admin");
  return user;
}

async function findUserOrThrow(id: string): Promise<UserDocument> {
  const normalizedId = normalizeUserObjectId(id, "userId");
  const user = (await UserModel.findById(normalizedId)) as UserDocument | null;

  if (!user) {
    throw new NotFoundError("User khong ton tai");
  }

  return user;
}

async function countOtherActiveAdmins(userId: string): Promise<number> {
  return UserModel.countDocuments({
    _id: {
      $ne: new Types.ObjectId(userId)
    },
    roles: "admin",
    is_active: true
  });
}

function rolesEqual(left: UserRole[], right: UserRole[]): boolean {
  const leftSet = new Set(left);
  const rightSet = new Set(right);

  return leftSet.size === rightSet.size && [...leftSet].every((role) => rightSet.has(role));
}

export async function getAllUsers(
  filterInput: AdminUserFilterInput | null | undefined,
  paginationInput: AdminUserPaginationInput | null | undefined,
  context: GraphQLContext
): Promise<UserListResult> {
  requireAdmin(context);

  const filter = normalizeAdminUserFilter(filterInput);
  const pagination = normalizeAdminUserPagination(paginationInput);
  const query: FilterQuery<UserModelFields> = {};

  if (filter.search) {
    const searchRegex = new RegExp(escapeRegExp(filter.search), "i");
    query.$or = [{ full_name: searchRegex }, { email: searchRegex }];
  }

  if (filter.role) {
    query.roles = filter.role;
  }

  if (filter.is_active !== undefined) {
    query.is_active = filter.is_active;
  }

  const [users, total] = await Promise.all([
    UserModel.find(query).sort({ created_at: -1 }).skip(pagination.skip).limit(pagination.limit),
    UserModel.countDocuments(query)
  ]);

  return {
    users: users as UserDocument[],
    pagination: toPaginationInfo(total, pagination)
  };
}

export async function getUserById(id: string, context: GraphQLContext): Promise<UserDocument> {
  requireAdmin(context);
  return findUserOrThrow(id);
}

export async function updateUserRole(
  userId: string,
  rolesInput: UserRole[],
  context: GraphQLContext
): Promise<UserDocument> {
  const admin = requireAdmin(context);
  requireCsrf(context);

  const targetUser = await findUserOrThrow(userId);
  const nextRoles = normalizeUserRoles(rolesInput);
  const currentRoles = [...targetUser.roles] as UserRole[];
  const removesAdminRole = currentRoles.includes("admin") && !nextRoles.includes("admin");

  if (targetUser.is_active && removesAdminRole) {
    const otherActiveAdmins = await countOtherActiveAdmins(String(targetUser._id));

    if (otherActiveAdmins === 0) {
      throw new ConflictError("Khong the go role admin cuoi cung", {
        field: "roles",
        domainCode: "LAST_ACTIVE_ADMIN"
      });
    }
  }

  if (rolesEqual(currentRoles, nextRoles)) {
    return targetUser;
  }

  targetUser.roles = nextRoles;
  await targetUser.save();
  await revokeAllRefreshTokens(targetUser._id, context.now);
  await auditService.record({
    actorId: admin._id,
    action: "user.role_update",
    targetType: "user",
    targetId: String(targetUser._id),
    requestId: context.requestId,
    ip: context.ip,
    userAgent: context.userAgent,
    metadata: {
      previousRoles: currentRoles,
      nextRoles
    }
  });

  return targetUser;
}

export async function toggleUserActive(
  userId: string,
  isActive: boolean,
  context: GraphQLContext
): Promise<UserDocument> {
  const admin = requireAdmin(context);
  requireCsrf(context);

  const targetUser = await findUserOrThrow(userId);
  const targetUserId = String(targetUser._id);

  if (targetUserId === admin._id && !isActive) {
    throw new ConflictError("Admin khong the tu khoa tai khoan minh", {
      field: "userId",
      domainCode: "ADMIN_SELF_LOCK"
    });
  }

  if (targetUser.roles.includes("admin") && targetUser.is_active && !isActive) {
    const otherActiveAdmins = await countOtherActiveAdmins(targetUserId);

    if (otherActiveAdmins === 0) {
      throw new ConflictError("Khong the khoa admin active cuoi cung", {
        field: "userId",
        domainCode: "LAST_ACTIVE_ADMIN"
      });
    }
  }

  if (targetUser.is_active === isActive) {
    return targetUser;
  }

  const previousIsActive = targetUser.is_active;
  targetUser.is_active = isActive;
  await targetUser.save();

  if (!isActive) {
    await revokeAllRefreshTokens(targetUser._id, context.now);
  }

  await auditService.record({
    actorId: admin._id,
    action: isActive ? "user.unlock" : "user.lock",
    targetType: "user",
    targetId: targetUserId,
    requestId: context.requestId,
    ip: context.ip,
    userAgent: context.userAgent,
    metadata: {
      previousIsActive,
      nextIsActive: isActive
    }
  });

  return targetUser;
}

