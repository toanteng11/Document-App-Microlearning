import { GraphQLScalarType, Kind, type ValueNode } from "graphql";
import { env } from "../../config/env";
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  refreshToken,
  register,
  resetPassword
} from "../../modules/auth/auth.service";
import { requireAuth } from "../../modules/auth/auth.guards";
import {
  confirmPaymentSession as confirmPaymentSessionService,
  createPaymentSession as createPaymentSessionService,
  getPaymentSession as getPaymentSessionService
} from "../../modules/payments/payment-session.service";
import type { CourseDocument } from "../../models/Course.model";
import {
  archiveCourse as archiveCourseService,
  createCourse as createCourseService,
  getCourseById as getCourseByIdService,
  getMyCourses as getMyCoursesService,
  getPublishedCourses as getPublishedCoursesService,
  publishCourse as publishCourseService,
  resolveCourseInstructor,
  resolveCourseSections,
  searchCourses as searchCoursesService,
  updateCourse as updateCourseService
} from "../../modules/courses/course.service";
import type {
  CourseFilterInput,
  CreateCourseInput,
  PaginationInput,
  UpdateCourseInput
} from "../../modules/courses/course.types";
import type { CourseStatus } from "../../modules/courses/course.constants";
import { getMyProfile, updateMyProfile } from "../../modules/users/profile.service";
import type { GraphQLContext } from "../context";

function parseJsonLiteral(ast: ValueNode): unknown {
  switch (ast.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return ast.value;
    case Kind.INT:
    case Kind.FLOAT:
      return Number(ast.value);
    case Kind.NULL:
      return null;
    case Kind.LIST:
      return ast.values.map(parseJsonLiteral);
    case Kind.OBJECT:
      return Object.fromEntries(
        ast.fields.map((field) => [field.name.value, parseJsonLiteral(field.value)])
      );
    default:
      return null;
  }
}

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

const jsonScalar = new GraphQLScalarType({
  name: "JSON",
  description: "Arbitrary JSON value used for deferred lesson content contracts.",
  serialize(value) {
    return value;
  },
  parseValue(value) {
    return value;
  },
  parseLiteral: parseJsonLiteral
});

export const resolvers = {
  Date: dateScalar,
  JSON: jsonScalar,
  Course: {
    instructor(parent: CourseDocument) {
      return resolveCourseInstructor(parent);
    },
    sections() {
      return resolveCourseSections();
    }
  },
  Query: {
    serverInfo(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return {
        name: "microlearning-api",
        environment: env.NODE_ENV,
        requestId: context.requestId,
        time: context.now
      };
    },
    async me(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getMyProfile(context);
    },
    async getMyProfile(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getMyProfile(context);
    },
    getPublishedCourses(
      _parent: unknown,
      args: { filter?: CourseFilterInput | null; pagination?: PaginationInput | null }
    ) {
      return getPublishedCoursesService(args);
    },
    searchCourses(
      _parent: unknown,
      args: { keyword?: string | null; pagination?: PaginationInput | null }
    ) {
      return searchCoursesService(args);
    },
    getCourseById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getCourseByIdService(args.id, context);
    },
    getMyCourses(
      _parent: unknown,
      args: { status?: CourseStatus | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getMyCoursesService({
        ...args,
        context
      });
    },
    getPaymentSession(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getPaymentSessionService({
        id: args.id,
        now: context.now
      });
    }
  },
  Mutation: {
    async register(
      _parent: unknown,
      args: { input: { full_name: string; email: string; password: string } },
      context: GraphQLContext
    ) {
      return register(args.input, context);
    },
    async login(
      _parent: unknown,
      args: { email: string; password: string },
      context: GraphQLContext
    ) {
      return login(args, context);
    },
    async logout(_parent: unknown, _args: unknown, context: GraphQLContext) {
      requireAuth(context);
      return logout(context);
    },
    async refreshToken(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return refreshToken(context);
    },
    async forgotPassword(_parent: unknown, args: { email: string }, context: GraphQLContext) {
      return forgotPassword(args.email, context);
    },
    async resetPassword(
      _parent: unknown,
      args: { token: string; newPassword: string },
      context: GraphQLContext
    ) {
      return resetPassword(args, context);
    },
    async changePassword(
      _parent: unknown,
      args: { currentPassword: string; newPassword: string },
      context: GraphQLContext
    ) {
      return changePassword(args, context);
    },
    async updateMyProfile(
      _parent: unknown,
      args: { input: { full_name?: string; bio?: string; avatar_url?: string } },
      context: GraphQLContext
    ) {
      return updateMyProfile(args.input, context);
    },
    createCourse(_parent: unknown, args: { input: CreateCourseInput }, context: GraphQLContext) {
      return createCourseService(args.input, context);
    },
    updateCourse(
      _parent: unknown,
      args: { id: string; input: UpdateCourseInput },
      context: GraphQLContext
    ) {
      return updateCourseService(args.id, args.input, context);
    },
    publishCourse(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return publishCourseService(args.id, context);
    },
    archiveCourse(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return archiveCourseService(args.id, context);
    },
    createPaymentSession(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return createPaymentSessionService({
        courseId: args.courseId,
        learnerId: context.user?._id,
        now: context.now
      });
    },
    confirmPaymentSession(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return confirmPaymentSessionService({
        id: args.id,
        learnerId: context.user?._id,
        now: context.now
      });
    }
  }
};
