import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

const schema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "HIDDEN"], { errorMap: () => ({ message: "Noto'g'ri status" }) }),
});

/** Admin xizmatni tasdiqlaydi, rad etadi yoki yashiradi. */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser(["ADMIN"]);
  if (!auth.user) return fail(auth.error, auth.status);

  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Xizmat topilmadi", 404);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));

  const service = await prisma.service.findUnique({ where: { id: params.id } });
  if (!service) return fail("Xizmat topilmadi", 404);

  const updated = await prisma.service.update({
    where: { id: params.id },
    data: { status: parsed.data.status },
  });
  return ok({ id: updated.id, status: updated.status });
}
