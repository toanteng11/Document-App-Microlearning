import { createContext } from "react";
import type { AuthStatus, AuthUser, LoginInput, RegisterInput } from "./auth.types";

export type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  login(input: LoginInput): Promise<AuthUser>;
  register(input: RegisterInput): Promise<AuthUser>;
  logout(): Promise<void>;
  refreshSession(): Promise<boolean>;
  refetchMe(): Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
