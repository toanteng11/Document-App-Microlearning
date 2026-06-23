export type AppErrorCode =
  | "BAD_USER_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYMENT_SESSION_EXPIRED"
  | "RATE_LIMITED"
  | "INTERNAL_SERVER_ERROR";

export type AppErrorDetails = {
  field?: string;
  domainCode?: string;
  [key: string]: unknown;
};

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly statusCode: number;
  public readonly details?: AppErrorDetails;
  public readonly isOperational = true;

  constructor(message: string, code: AppErrorCode, statusCode: number, details?: AppErrorDetails) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid input", details?: AppErrorDetails) {
    super(message, "BAD_USER_INPUT", 400, details);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = "Authentication is required") {
    super(message, "UNAUTHENTICATED", 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(
    message = "You do not have permission to perform this action",
    details?: AppErrorDetails
  ) {
    super(message, "FORBIDDEN", 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource was not found") {
    super(message, "NOT_FOUND", 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict", details?: AppErrorDetails) {
    super(message, "CONFLICT", 409, details);
  }
}

export class PaymentSessionExpiredError extends AppError {
  constructor(message = "Payment session has expired") {
    super(message, "PAYMENT_SESSION_EXPIRED", 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests") {
    super(message, "RATE_LIMITED", 429);
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(error.message, "INTERNAL_SERVER_ERROR", 500);
  }

  return new AppError("Internal server error", "INTERNAL_SERVER_ERROR", 500);
}
