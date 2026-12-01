import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "kr_session";
export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "admin" | "user";
}

const secret = () =>
  new TextEncoder().encode(process.env.AUTH_SECRET || "kongu-rekla-dev-secret-change-me-in-production");

export async function signSession(p: SessionPayload) {
  return new SignJWT({ ...p })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySession(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
