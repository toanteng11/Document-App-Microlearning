import type { UserDocument, UserRole } from "../../models/User.model";
import type { PaginationInfo, PaginationInput } from "../courses/course.types";

export type AdminUserFilterInput = {
  search?: string | null;
  role?: UserRole | null;
  is_active?: boolean | null;
};

export type AdminUserPaginationInput = PaginationInput;

export type UserListResult<TUser = UserDocument> = {
  users: TUser[];
  pagination: PaginationInfo;
};

