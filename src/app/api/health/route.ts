import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok({ status: "healthy" });
  } catch {
    return fail("Ma'lumotlar bazasiga ulanib bo'lmadi", 503);
  }
}
