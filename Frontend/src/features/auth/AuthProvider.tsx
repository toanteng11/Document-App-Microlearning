import { useApolloClient } from "@apollo/client/react";
import { type PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import {
  LOGIN_MUTATION,
  LOGOUT_MUTATION,
  REFRESH_TOKEN_MUTATION,
  REGISTER_MUTATION
} from "../../graphql/mutations/auth";
import { ME_QUERY } from "../../graphql/queries/auth";
import { extractAppError } from "../../shared/lib/formErrors";
import type { AuthUser, LoginInput, RegisterInput } from "./auth.types";
import { AuthContext, type AuthContextValue } from "./auth-context";

type AuthPayloadResult = {
  user: AuthUser;
  accessToken: string;
};

export function AuthProvider({ children }: PropsWithChildren) {
  const client = useApolloClient();
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  const refetchMe = useCallback(async () => {
    try {
      const result = await client.query<{ me: AuthUser }>({
        query: ME_QUERY,
        fetchPolicy: "network-only"
      });

      if (!result.data?.me) {
        setUser(null);
        setStatus("anonymous");
        return;
      }

      setUser(result.data.me);
      setStatus("authenticated");
    } catch (error) {
      const appError = extractAppError(error);

      if (appError.code !== "UNAUTHENTICATED" && import.meta.env.DEV) {
        console.warn("[Auth] me query failed", error);
      }

      setUser(null);
      setStatus("anonymous");
    }
  }, [client]);

  useEffect(() => {
    let isMounted = true;

    async function bootSession() {
      try {
        const result = await client.query<{ me: AuthUser }>({
          query: ME_QUERY,
          fetchPolicy: "network-only"
        });

        if (!isMounted) {
          return;
        }

        if (!result.data?.me) {
          setUser(null);
          setStatus("anonymous");
          return;
        }

        setUser(result.data.me);
        setStatus("authenticated");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const appError = extractAppError(error);

        if (appError.code !== "UNAUTHENTICATED" && import.meta.env.DEV) {
          console.warn("[Auth] me query failed", error);
        }

        setUser(null);
        setStatus("anonymous");
      }
    }

    void bootSession();

    return () => {
      isMounted = false;
    };
  }, [client]);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthUser> => {
      await client.clearStore();

      const result = await client.mutate<{ login: AuthPayloadResult }, LoginInput>({
        mutation: LOGIN_MUTATION,
        variables: input
      });

      if (!result.data?.login.user) {
        throw new Error("Login response did not include a user.");
      }

      setUser(result.data.login.user);
      setStatus("authenticated");
      return result.data.login.user;
    },
    [client]
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthUser> => {
      await client.clearStore();

      const result = await client.mutate<{ register: AuthPayloadResult }, { input: RegisterInput }>(
        {
          mutation: REGISTER_MUTATION,
          variables: { input }
        }
      );

      if (!result.data?.register.user) {
        throw new Error("Register response did not include a user.");
      }

      setUser(result.data.register.user);
      setStatus("authenticated");
      return result.data.register.user;
    },
    [client]
  );

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      await client.mutate<{ refreshToken: { accessToken: string } }>({
        mutation: REFRESH_TOKEN_MUTATION
      });
      await refetchMe();
      return true;
    } catch (_error) {
      setUser(null);
      setStatus("anonymous");
      await client.clearStore();
      return false;
    }
  }, [client, refetchMe]);

  const logout = useCallback(async () => {
    try {
      await client.mutate({ mutation: LOGOUT_MUTATION });
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn("[Auth] logout failed; clearing local auth state", error);
      }
    } finally {
      setUser(null);
      setStatus("anonymous");
      await client.clearStore();
    }
  }, [client]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login,
      register,
      logout,
      refreshSession,
      refetchMe
    }),
    [login, logout, refetchMe, refreshSession, register, status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
