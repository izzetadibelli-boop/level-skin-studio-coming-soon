import { NextResponse } from "next/server";
import { blockedMessages } from "./blocked-slots";
import { AppError } from "./booking";

export function fail(error: unknown) {
  if (error instanceof AppError) {
    const status =
      error.code === "SLOT_TAKEN"
        ? 409
        : error.code === "RATE"
          ? 429
          : error.code === "NOT_FOUND"
            ? 404
            : error.code === "UNAUTHORIZED"
              ? 401
              : 400;
    if (error.code === "SLOT_BLOCKED") {
      const message = blockedMessages[error.locale];
      return NextResponse.json({ error: error.code, message }, { status: 409 });
    }
    return NextResponse.json({ error: error.code }, { status });
  }
  console.error(error);
  return NextResponse.json({ error: "GENERIC" }, { status: 500 });
}
