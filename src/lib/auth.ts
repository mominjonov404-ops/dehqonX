import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import type { UserRole } from "@prisma/client";
import { prisma } from "./db";

const COOKIE_NAME = "dx_session";
const TTL_DAYS = Number(process.env.SESSION_TTL_DAYS ?? 30);

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export const hashPassword = (password: string) => bcrypt.hash(password, 12);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

/** Sessiya tokenining o'zi cookie'da, bazada faqat uning hash'i saqlanadi. */
export async function createSession(userId: string, userAgent?: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash: sha256(token),
      userAgent: userAgent?.slice(0, 255) ?? null,
      expiresAt,
    },
  });

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { include: { profile: true } } },
  });

  if (!session || session.expiresAt < new Date() || session.user.status !== "ACTIVE") {
    return null;
  }
  return session.user;
}

export async function destroySession() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  cookies().delete(COOKIE_NAME);
}

/** API route'lar uchun: foydalanuvchi va rol tekshiruvi. */
export async function requireUser(roles?: UserRole[]) {
  const user = await getCurrentUser();
  if (!user) return { user: null, error: "Avval tizimga kiring", status: 401 as const };
  if (roles && !roles.includes(user.role)) {
    return { user: null, error: "Bu amal uchun ruxsat yo'q", status: 403 as const };
  }
  return { user, error: null, status: 200 as const };
}
