import { NextRequest, NextResponse } from "next/server";
import { db, nowIso, uid } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { SESSION_COOKIE, signSession } from "@/lib/session";

// Public user sign-up (role: user). Admins are created via ADMIN_EMAIL/ADMIN_PASSWORD or the database.
export async function POST(req: NextRequest) {
  const { name, email, phone, password } = await req.json();
  const e = String(email || "").trim().toLowerCase();
  if (!name || !/^\S+@\S+\.\S+$/.test(e) || String(password || "").length < 6)
    return NextResponse.json({ error: "பெயர், சரியான மின்னஞ்சல், 6+ எழுத்து கடவுச்சொல் தேவை / Name, valid email and 6+ char password required" }, { status: 400 });
  const users = await db().list("users");
  if (users.some((u) => u.email.toLowerCase() === e))
    return NextResponse.json({ error: "இந்த மின்னஞ்சல் ஏற்கனவே உள்ளது / Email already registered" }, { status: 409 });
  const u = await db().insert("users", { id: uid("u_"), email: e, name: String(name), phone: phone || null, password_hash: hashPassword(String(password)), role: "user", created_at: nowIso() });
  const token = await signSession({ sub: u.id, email: u.email, name: u.name, role: u.role });
  const res = NextResponse.json({ ok: true, role: u.role });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
