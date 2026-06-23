import { createContext } from "react";

export type AuthContextValue = {
  status: "anonymous" | "authenticated" | "loading";
  user: null;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
