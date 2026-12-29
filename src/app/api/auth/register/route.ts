import { headers } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { clientIp, fail, ok, zodMessage } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

const schema = z
  .object({
    role: z.enum(["FARMER", "PROVIDER"], { errorMap: () => ({ message: "Rolni tanlang" }) }),
    fullName: z.string().trim().min(2, "Ism kamida 2 belgi bo'lsin").max(100),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(120)
      .optional()
      .transform((v) => v || undefined)
      .refine((v) => v === undefined || z.string().email().safeParse(v).success, "Email noto'g'ri"),
    phone: z
      .string()
      .trim()
      .max(20)
      .optional()
      .transform((v) => v || undefined)
      .refine((v) => v === undefined || /^\+?\d{9,15}$/.test(v), "Telefon raqam noto'g'ri"),
    password: z.string().min(8, "Parol kamida 8 belgi bo'lsin").max(72),
    businessName: z
      .string()
      .trim()
      .max(120)
      .optional()
      .transform((v) => v || undefined),
  })
  .refine((d) => d.email || d.phone, { message: "Email yoki telefon raqamni kiriting", path: ["email"] })
  .refine((d) => d.role !== "PROVIDER" || d.businessName, {
    message: "Xizmat ko'rsatuvchi uchun biznes nomini kiriting",
    path: ["businessName"],
  });

export async function POST(req: Request) {
  const ip = clientIp(headers());
  if (!rateLimit(`register:${ip}`, 10)) {
    return fail("Juda ko'p urinish. Bir necha daqiqadan keyin qayta urinib ko'ring", 429);
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const data = parsed.data;

  try {
    const user = await prisma.user.create({
      data: {
        email: data.email ?? null,
        phone: data.phone ?? null,
        passwordHash: await hashPassword(data.password),
        role: data.role,
        profile: { create: { fullName: data.fullName } },
        ...(data.role === "PROVIDER" ? { provider: { create: { businessName: data.businessName! } } } : {}),
      },
    });

    await createSession(user.id, headers().get("user-agent") ?? undefined);
    return ok({ role: user.role }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail("Bu email yoki telefon raqam allaqachon ro'yxatdan o'tgan", 409);
    }
    throw error;
  }
}
