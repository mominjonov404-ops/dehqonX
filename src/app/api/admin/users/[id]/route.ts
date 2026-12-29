import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

const schema = z.object({
  status: z.enum(["ACTIVE", "BLOCKED"], { errorMap: () => ({ message: "Noto'g'ri status" }) }),
});

/** Admin foydalanuvchini bloklaydi yoki blokdan chiqaradi. O'zini bloklay olmaydi. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser(["ADMIN"]);
  if (!auth.user) return fail(auth.error, auth.status);

  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Foydalanuvchi topilmadi", 404);
  if (params.id === auth.user.id) return fail("O'zingizni bloklay olmaysiz", 400);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));

  const updated = await prisma.user.update({
    where: { id: params.id },
    data: { status: parsed.data.status },
    select: { id: true, status: true },
  }).catch(() => null);

  if (!updated) return fail("Foydalanuvchi topilmadi", 404);

  if (parsed.data.status === "BLOCKED") {
    // Bloklangan foydalanuvchining barcha sessiyalari bekor qilinadi.
    await prisma.session.deleteMany({ where: { userId: params.id } });
  }
  return ok(updated);
}
