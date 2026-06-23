export type ApiErrorCode =
  | "BAD_USER_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYMENT_SESSION_EXPIRED"
  | "RATE_LIMITED"
  | "INTERNAL_SERVER_ERROR";

const errorMessages: Record<ApiErrorCode, string> = {
  BAD_USER_INPUT: "The submitted data is not valid.",
  UNAUTHENTICATED: "Please sign in to continue.",
  FORBIDDEN: "You do not have permission to perform this action.",
  NOT_FOUND: "The requested data could not be found.",
  CONFLICT: "The data is in a conflicting state.",
  PAYMENT_SESSION_EXPIRED: "The payment session has expired. Please create a new session.",
  RATE_LIMITED: "You are doing that too quickly. Please try again later.",
  INTERNAL_SERVER_ERROR: "The system is having trouble. Please try again later."
};

export function getApiErrorMessage(code?: string): string {
  if (code && code in errorMessages) {
    return errorMessages[code as ApiErrorCode];
  }

  return errorMessages.INTERNAL_SERVER_ERROR;
}
