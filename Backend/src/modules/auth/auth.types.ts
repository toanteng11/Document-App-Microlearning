import type { UserRole } from "../../models/User.model";

export type RegisterInput = {
  full_name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthUserPayload = {
  _id: string;
  email: string;
  roles: UserRole[];
  is_active: boolean;
};

export type AuthPayload = {
  user: unknown;
  accessToken: string;
};

export type SuccessResponse = {
  success: true;
  message: string;
};
