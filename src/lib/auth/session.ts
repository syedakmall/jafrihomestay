import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_MAX_AGE, readSessionToken, signSessionToken } from "./token";

export async function createSession(username: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSessionToken(username), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function verifySession(): Promise<{ username: string } | null> {
  const store = await cookies();
  return readSessionToken(store.get(SESSION_COOKIE)?.value);
}
