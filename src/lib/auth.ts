import { createHash, randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "accsol_session";

export function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  const input = Buffer.from(hashPassword(password));
  const stored = Buffer.from(hash);
  if (input.length !== stored.length) return false;
  return timingSafeEqual(input, stored);
}

export function createSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function getSessionToken(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookieToken) return cookieToken;

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  return null;
}

export function sessionCookieOptions(token: string) {
  return {
    name: AUTH_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function clearSessionCookie() {
  return {
    name: AUTH_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

export { AUTH_COOKIE };
