import { CombinedGraphQLErrors, ServerError } from "@apollo/client/errors";
import { getApiErrorMessage } from "../../graphql/errorMap";

export type AppError = {
  code: string;
  message: string;
  field?: string;
  requestId?: string;
  domainCode?: string;
};

function normalizeExtensions(extensions: unknown): Partial<AppError> {
  if (!extensions || typeof extensions !== "object") {
    return {};
  }

  const record = extensions as Record<string, unknown>;

  return {
    code: typeof record.code === "string" ? record.code : undefined,
    field: typeof record.field === "string" ? record.field : undefined,
    requestId: typeof record.requestId === "string" ? record.requestId : undefined,
    domainCode: typeof record.domainCode === "string" ? record.domainCode : undefined
  };
}

function normalizeHttpStatusCode(statusCode: number): AppError["code"] {
  if (statusCode === 400) {
    return "BAD_USER_INPUT";
  }

  if (statusCode === 401) {
    return "UNAUTHENTICATED";
  }

  if (statusCode === 403) {
    return "FORBIDDEN";
  }

  if (statusCode === 404) {
    return "NOT_FOUND";
  }

  if (statusCode === 409) {
    return "CONFLICT";
  }

  if (statusCode === 429) {
    return "RATE_LIMITED";
  }

  return "INTERNAL_SERVER_ERROR";
}

function parseServerErrorBody(bodyText: string): Partial<AppError> {
  try {
    const parsed = JSON.parse(bodyText) as {
      error?: {
        code?: unknown;
        message?: unknown;
        requestId?: unknown;
        details?: {
          domainCode?: unknown;
          field?: unknown;
        };
      };
    };
    const error = parsed.error;

    if (!error) {
      return {};
    }

    return {
      code: typeof error.code === "string" ? error.code : undefined,
      message: typeof error.message === "string" ? error.message : undefined,
      requestId: typeof error.requestId === "string" ? error.requestId : undefined,
      domainCode:
        typeof error.details?.domainCode === "string" ? error.details.domainCode : undefined,
      field: typeof error.details?.field === "string" ? error.details.field : undefined
    };
  } catch (_error) {
    return {};
  }
}

export function extractAppError(error: unknown): AppError {
  if (CombinedGraphQLErrors.is(error)) {
    const [firstError] = error.errors;
    const extensions = normalizeExtensions(firstError?.extensions);
    const code = extensions.code ?? "INTERNAL_SERVER_ERROR";

    return {
      code,
      message: firstError?.message || getApiErrorMessage(code),
      field: extensions.field,
      requestId: extensions.requestId,
      domainCode: extensions.domainCode
    };
  }

  if (ServerError.is(error)) {
    const parsedBody = parseServerErrorBody(error.bodyText);
    const code = parsedBody.code ?? normalizeHttpStatusCode(error.statusCode);

    return {
      code,
      message:
        code === "RATE_LIMITED"
          ? getApiErrorMessage("RATE_LIMITED")
          : parsedBody.message || getApiErrorMessage(code),
      field: parsedBody.field,
      requestId: parsedBody.requestId,
      domainCode: parsedBody.domainCode
    };
  }

  if (error instanceof Error) {
    return {
      code: "INTERNAL_SERVER_ERROR",
      message: error.message || getApiErrorMessage("INTERNAL_SERVER_ERROR")
    };
  }

  return {
    code: "INTERNAL_SERVER_ERROR",
    message: getApiErrorMessage("INTERNAL_SERVER_ERROR")
  };
}
