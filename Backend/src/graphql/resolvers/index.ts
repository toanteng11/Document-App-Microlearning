import { GraphQLScalarType, Kind } from "graphql";
import { env } from "../../config/env";
import {
  confirmPaymentSession as confirmPaymentSessionService,
  createPaymentSession as createPaymentSessionService,
  getPaymentSession as getPaymentSessionService
} from "../../modules/payments/payment-session.service";
import type { GraphQLContext } from "../context";

const dateScalar = new GraphQLScalarType({
  name: "Date",
  description: "Date scalar serialized as ISO-8601 string.",
  serialize(value) {
    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === "string" || typeof value === "number") {
      return new Date(value).toISOString();
    }

    throw new TypeError("Date scalar can only serialize Date, string or number values");
  },
  parseValue(value) {
    if (typeof value === "string" || typeof value === "number") {
      return new Date(value);
    }

    throw new TypeError("Date scalar can only parse string or number values");
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING || ast.kind === Kind.INT) {
      return new Date(ast.value);
    }

    return null;
  }
});

export const resolvers = {
  Date: dateScalar,
  Query: {
    serverInfo(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return {
        name: "microlearning-api",
        environment: env.NODE_ENV,
        requestId: context.requestId,
        time: context.now
      };
    },
    getPaymentSession(
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) {
      return getPaymentSessionService({
        id: args.id,
        now: context.now
      });
    }
  },
  Mutation: {
    createPaymentSession(
      _parent: unknown,
      args: { courseId: string },
      context: GraphQLContext
    ) {
      return createPaymentSessionService({
        courseId: args.courseId,
        learnerId: context.user?._id,
        now: context.now
      });
    },
    confirmPaymentSession(
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ) {
      return confirmPaymentSessionService({
        id: args.id,
        learnerId: context.user?._id,
        now: context.now
      });
    }
  }
};
