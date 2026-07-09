import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client";
import { ErrorLink } from "@apollo/client/link/error";
import { getCookieValue } from "../shared/lib/cookies";

const graphqlUrl = import.meta.env.VITE_GRAPHQL_URL || "http://localhost:4000/graphql";

const requestIdLink = new ApolloLink((operation, forward) => {
  const requestId = crypto.randomUUID?.() ?? `req_${Date.now()}`;
  const csrfToken = getCookieValue("csrfToken");

  operation.setContext(({ headers = {} }) => ({
    headers: {
      ...headers,
      "X-Request-Id": requestId,
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {})
    }
  }));

  return forward(operation);
});

const errorLink = new ErrorLink(({ error }) => {
  if (import.meta.env.DEV) {
    console.warn("[GraphQL]", error);
  }
});

const httpLink = new HttpLink({
  uri: graphqlUrl,
  credentials: "include"
});

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: ApolloLink.from([requestIdLink, errorLink, httpLink]),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "cache-and-network"
    }
  }
});

export const graphqlConfig = {
  graphqlUrl
};
