import { ApolloServer } from "@apollo/server";
import { unwrapResolverError } from "@apollo/server/errors";
import type { ApolloServerPlugin } from "@apollo/server";
import { env } from "../config/env";
import { typeDefs } from "./typeDefs";
import { resolvers } from "./resolvers";
import { AppError, toAppError, ValidationError } from "../shared/errors";
import type { GraphQLContext } from "./context";
import { createComplexityLimitRule } from "./security/complexityLimit";
import { createDepthLimitRule } from "./security/depthLimit";

const requestIdPlugin: ApolloServerPlugin<GraphQLContext> = {
  async requestDidStart() {
    return {
      async didEncounterErrors(requestContext) {
        for (const error of requestContext.errors) {
          error.extensions.requestId = requestContext.contextValue.requestId;
        }
      }
    };
  }
};

export function createApolloServer(): ApolloServer<GraphQLContext> {
  const introspectionEnabled =
    env.NODE_ENV === "production" ? process.env.GRAPHQL_INTROSPECTION === "true" : env.GRAPHQL_INTROSPECTION;

  return new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    introspection: introspectionEnabled,
    validationRules: [
      createDepthLimitRule(env.GRAPHQL_DEPTH_LIMIT),
      createComplexityLimitRule(env.GRAPHQL_COMPLEXITY_LIMIT)
    ],
    plugins: [requestIdPlugin],
    formatError(formattedError, error) {
      const originalError = unwrapResolverError(error);
      const apolloCode =
        typeof formattedError.extensions?.code === "string" ? formattedError.extensions.code : null;
      const domainCode =
        typeof formattedError.extensions?.domainCode === "string"
          ? formattedError.extensions.domainCode
          : null;
      const appError =
        originalError instanceof AppError
          ? originalError
          : apolloCode === "QUERY_TOO_COMPLEX" ||
              domainCode === "GRAPHQL_DEPTH_LIMIT" ||
              domainCode === "GRAPHQL_COMPLEXITY_LIMIT"
            ? new AppError(formattedError.message, "QUERY_TOO_COMPLEX", 400, {
                domainCode: domainCode ?? "GRAPHQL_COMPLEXITY_LIMIT"
              })
          : apolloCode === "GRAPHQL_PARSE_FAILED" ||
              apolloCode === "GRAPHQL_VALIDATION_FAILED" ||
              apolloCode === "BAD_USER_INPUT"
            ? new ValidationError(formattedError.message)
            : toAppError(originalError);

      return {
        message:
          env.NODE_ENV === "production" && appError.code === "INTERNAL_SERVER_ERROR"
            ? "Internal server error"
            : formattedError.message,
        locations: formattedError.locations,
        path: formattedError.path,
        extensions: {
          ...formattedError.extensions,
          code: appError.code,
          statusCode: appError.statusCode,
          ...(appError.details?.field ? { field: appError.details.field } : {}),
          ...(appError.details?.domainCode ? { domainCode: appError.details.domainCode } : {})
        }
      };
    }
  });
}
