import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, signSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const users = await db().list("users");
  const u = users.find((x) => x.email.toLowerCase() === String(email || "").trim().toLowerCase());
  if (!u || !verifyPassword(String(password || ""), u.password_hash))
    return NextResponse.json({ error: "தவறான மின்னஞ்சல் அல்லது கடவுச்சொல் / Invalid email or password" }, { status: 401 });
  const token = await signSession({ sub: u.id, email: u.email, name: u.name, role: u.role });
  const res = NextResponse.json({ ok: true, role: u.role });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
