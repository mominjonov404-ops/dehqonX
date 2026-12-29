import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

const schema = z.object({
  status: z.enum(["IN_REVIEW", "RESOLVED", "DISMISSED"], { errorMap: () => ({ message: "Noto'g'ri status" }) }),
  resolution: z.string().trim().max(2000).optional().transform((v) => v || undefined),
});

/** Admin shikoyatni ko'rib chiqadi: holatini o'zgartiradi va natijani yozadi. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser(["ADMIN"]);
  if (!auth.user) return fail(auth.error, auth.status);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Shikoyat topilmadi", 404);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));

  const updated = await prisma.complaint.update({
    where: { id: params.id },
    data: { status: parsed.data.status, resolution: parsed.data.resolution },
    select: { id: true, status: true },
  }).catch(() => null);

  if (!updated) return fail("Shikoyat topilmadi", 404);
  return ok(updated);
}
