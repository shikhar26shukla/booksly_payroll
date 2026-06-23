import { createSessionToken, hashPassword, sessionCookieOptions, verifyPassword } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { User } from "@/types/domain";
import { NextResponse, type NextRequest } from "next/server";

type AuthUserDoc = User & { passwordHash?: string; sessionToken?: string };

function isMongoError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === "MongoServerError" ||
      err.name === "MongoServerSelectionError" ||
      err.name === "MongoNetworkError" ||
      err.message.includes("MONGODB_URI"))
  );
}

function handleDbError(err: unknown, context: string) {
  console.error(`${context}:`, err);
  if (isMongoError(err)) {
    return jsonError("Database unavailable", 503);
  }
  return jsonError("Internal server error", 500);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email: string; password: string };
    if (!body.email || !body.password) {
      return jsonError("Email and password are required");
    }

    const db = await getDb();
    const user = await db.collection<AuthUserDoc>(COLLECTIONS.users).findOne({
      email: body.email.toLowerCase(),
      active: true,
    });

    if (!user?.passwordHash || !verifyPassword(body.password, user.passwordHash)) {
      return jsonError("Invalid credentials", 401);
    }

    const token = createSessionToken();
    await db
      .collection(COLLECTIONS.users)
      .updateOne({ id: user.id }, { $set: { sessionToken: token } });

    const { passwordHash: _ph, sessionToken: _st, ...safeUser } = user;
    const response = jsonOk({ user: safeUser, accessToken: token });
    response.cookies.set(sessionCookieOptions(token));
    return response;
  } catch (err) {
    return handleDbError(err, "Login failed");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get("accsol_session")?.value;
    if (token) {
      const db = await getDb();
      await db
        .collection(COLLECTIONS.users)
        .updateMany({ sessionToken: token }, { $unset: { sessionToken: "" } });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: "accsol_session",
      value: "",
      httpOnly: true,
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    return handleDbError(err, "Logout failed");
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("accsol_session")?.value;
    if (!token) return jsonError("Not authenticated", 401);

    const db = await getDb();
    const user = await db.collection<AuthUserDoc>(COLLECTIONS.users).findOne({
      sessionToken: token,
      active: true,
    });

    if (!user) return jsonError("Not authenticated", 401);

    const { passwordHash: _ph, sessionToken: _st, ...safeUser } = user;
    return jsonOk({ user: safeUser, accessToken: token });
  } catch (err) {
    return handleDbError(err, "Session check failed");
  }
}
