/**
 * NEW FILE — Standardized API response helpers
 * Every route returns { success, data } or { success, message, errorCode }.
 */
import { NextResponse } from "next/server";
import { AppError } from "./errors";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function created<T>(data: T) {
  return NextResponse.json({ success: true, data }, { status: 201 });
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function handleError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        errorCode: error.errorCode,
      },
      { status: error.statusCode }
    );
  }

  // Mongoose duplicate key error
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: number }).code === 11000
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "A record with this data already exists.",
        errorCode: "DUPLICATE",
      },
      { status: 409 }
    );
  }

  console.error("[Unhandled API Error]", error);
  return NextResponse.json(
    {
      success: false,
      message: "An unexpected error occurred.",
      errorCode: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}
