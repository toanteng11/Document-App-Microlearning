import { ApolloServer } from "@apollo/server";
import { unwrapResolverError } from "@apollo/server/errors";
import type { ApolloServerPlugin } from "@apollo/server";
import { env } from "../config/env";
import { typeDefs } from "./typeDefs";
import { resolvers } from "./resolvers";
import { AppError, toAppError, ValidationError } from "../shared/errors";
import type { GraphQLContext } from "./context";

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
  return new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    introspection: env.GRAPHQL_INTROSPECTION,
    plugins: [requestIdPlugin],
    formatError(formattedError, error) {
      const originalError = unwrapResolverError(error);
      const apolloCode =
        typeof formattedError.extensions?.code === "string" ? formattedError.extensions.code : null;
      const appError =
        originalError instanceof AppError
          ? originalError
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
