import { getSessionToken } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { User } from "@/types/domain";
import type { NextRequest } from "next/server";

export async function getAuthUser(request: NextRequest): Promise<User | null> {
  const token = getSessionToken(request);
  if (!token) return null;

  const db = await getDb();
  const user = await db.collection<User>(COLLECTIONS.users).findOne({
    sessionToken: token,
    active: true,
  });

  if (!user) return null;
  const {
    sessionToken: _sessionToken,
    passwordHash: _passwordHash,
    ...safeUser
  } = user as User & { sessionToken?: string; passwordHash?: string };
  return safeUser;
}

export async function requireAuth(request: NextRequest): Promise<User | null> {
  return getAuthUser(request);
}
