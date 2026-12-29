import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { clientIp, fail, ok, zodMessage } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  login: z.string().trim().min(3, "Email yoki telefon kiriting").max(120),
  password: z.string().min(1, "Parolni kiriting").max(72),
});

export async function POST(req: Request) {
  const ip = clientIp(headers());
  if (!rateLimit(`login:${ip}`, 10)) {
    return fail("Juda ko'p urinish. Bir necha daqiqadan keyin qayta urinib ko'ring", 429);
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const { login, password } = parsed.data;

  const isEmail = login.includes("@");
  const user = await prisma.user.findFirst({
    where: isEmail ? { email: login.toLowerCase() } : { phone: login },
  });

  // Email yoki parol noto'g'ri ekanini oshkor qilmaslik uchun bir xil xabar.
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return fail("Login yoki parol noto'g'ri", 401);
  }
  if (user.status !== "ACTIVE") {
    return fail("Hisobingiz bloklangan. Qo'llab-quvvatlash bilan bog'laning", 403);
  }

  await createSession(user.id, headers().get("user-agent") ?? undefined);
  return ok({ role: user.role });
}
