import { CombinedGraphQLErrors } from "@apollo/client/errors";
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
