/**
 * NEW FILE — Centralized error types
 * All services throw AppError; API routes catch and format consistently.
 */

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "DUPLICATE"
  | "COIN_DUPLICATE"
  | "INTERNAL_ERROR"
  | "RATE_LIMITED";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: ErrorCode;

  constructor(message: string, statusCode: number, errorCode: ErrorCode) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    // Maintains proper stack trace in V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  static notFound(resource = "Resource") {
    return new AppError(`${resource} not found`, 404, "NOT_FOUND");
  }

  static unauthorized(msg = "Authentication required") {
    return new AppError(msg, 401, "UNAUTHORIZED");
  }

  static forbidden(msg = "Access denied") {
    return new AppError(msg, 403, "FORBIDDEN");
  }

  static validation(msg: string) {
    return new AppError(msg, 400, "VALIDATION_ERROR");
  }

  static duplicate(msg: string) {
    return new AppError(msg, 409, "DUPLICATE");
  }

  static rateLimited() {
    return new AppError("Too many requests. Please slow down.", 429, "RATE_LIMITED");
  }

  static internal(msg = "Internal server error") {
    return new AppError(msg, 500, "INTERNAL_ERROR");
  }
}
