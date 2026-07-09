export type RestAppError = {
  message: string;
  code: string;
  statusCode?: number;
  requestId?: string;
  field?: string;
};

type RestErrorBody = {
  error?: {
    message?: string;
    code?: string;
    statusCode?: number;
    requestId?: string;
    field?: string;
    details?: {
      field?: string;
      domainCode?: string;
    };
  };
};

export function normalizeRestError(body: string | null | undefined, statusCode?: number): RestAppError {
  if (!body) {
    return {
      message: "Request failed. Please try again.",
      code: "REST_REQUEST_FAILED",
      statusCode
    };
  }

  try {
    const parsed = JSON.parse(body) as RestErrorBody;
    const error = parsed.error;

    return {
      message: error?.message ?? "Request failed. Please try again.",
      code: error?.code ?? "REST_REQUEST_FAILED",
      statusCode: error?.statusCode ?? statusCode,
      requestId: error?.requestId,
      field: error?.field ?? error?.details?.field
    };
  } catch (_error) {
    return {
      message: "Request failed. Please try again.",
      code: "REST_REQUEST_FAILED",
      statusCode
    };
  }
}
