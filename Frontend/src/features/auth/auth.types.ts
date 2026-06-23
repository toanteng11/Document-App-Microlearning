export type UserRole = "admin" | "instructor" | "learner";

export type AuthUser = {
  _id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  roles: UserRole[];
  bio?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string | null;
};

export type AuthStatus = "loading" | "authenticated" | "anonymous";

export type RegisterInput = {
  full_name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type SuccessResponse = {
  success: boolean;
  message?: string | null;
};
