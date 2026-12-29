import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export function zodMessage(error: ZodError) {
  return error.issues[0]?.message ?? "Noto'g'ri ma'lumot";
}

export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
