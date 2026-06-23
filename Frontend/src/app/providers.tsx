import { ApolloProvider } from "@apollo/client/react";
import type { PropsWithChildren } from "react";
import { AuthProvider } from "../features/auth/AuthProvider";
import { apolloClient } from "../graphql/client";

function ToastProvider({ children }: PropsWithChildren) {
  return <>{children}</>;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <ToastProvider>{children}</ToastProvider>
      </AuthProvider>
    </ApolloProvider>
  );
}
