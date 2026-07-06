import { NextResponse } from "next/server";

export interface ApiError {
  code: string;
  message: string;
}

export function jsonError(
  code: string,
  message: string,
  status: number,
): NextResponse<{ error: ApiError }> {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function jsonOk<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}
