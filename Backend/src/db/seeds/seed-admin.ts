import { connectDatabase, disconnectDatabase } from "../../config/db";
import { env } from "../../config/env";
import { UserModel, type UserRole } from "../../models/User.model";
import { logger } from "../../shared/logger/logger";
import {
  normalizeEmail,
  normalizeFullName,
  validatePasswordPolicy
} from "../../modules/auth/auth.validation";
import { hashPassword } from "../../modules/auth/password.service";

function assertAdminPassword(password: string | undefined): string {
  if (!password) {
    throw new Error("ADMIN_PASSWORD is required to seed the first admin user.");
  }

  validatePasswordPolicy(password, "ADMIN_PASSWORD");
  return password;
}

function uniqueRoles(roles: string[]): UserRole[] {
  const values = new Set<UserRole>();

  for (const role of roles) {
    if (role === "admin" || role === "instructor" || role === "learner") {
      values.add(role);
    }
  }

  return Array.from(values);
}

async function main(): Promise<void> {
  await connectDatabase();

  try {
    const email = normalizeEmail(env.ADMIN_EMAIL);
    const fullName = normalizeFullName(env.ADMIN_FULL_NAME);
    const password = assertAdminPassword(env.ADMIN_PASSWORD);
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      const roles = uniqueRoles([...existingUser.roles, "admin"]);

      if (roles.length !== existingUser.roles.length || !existingUser.roles.includes("admin")) {
        existingUser.roles = roles;
        existingUser.is_active = true;
        await existingUser.save();
      }

      logger.info({ email, action: "confirmed" }, "Admin seed confirmed existing user");
      return;
    }

    await UserModel.create({
      full_name: fullName,
      email,
      password_hash: await hashPassword(password),
      roles: ["admin"],
      is_active: true
    });

    logger.info({ email, action: "created" }, "Admin seed created admin user");
  } finally {
    await disconnectDatabase();
  }
}

void main();
