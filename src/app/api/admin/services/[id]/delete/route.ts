import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok } from "@/lib/api";

/**
 * Admin xizmatni butunlay o'chiradi. Buyurtmalari bor xizmatni o'chirib bo'lmaydi
 * (tarix saqlanishi kerak), bunday holatda uni faqat yashirish mumkin.
 */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser(["ADMIN"]);
  if (!auth.user) return fail(auth.error, auth.status);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Xizmat topilmadi", 404);

  const orders = await prisma.order.count({ where: { serviceId: params.id } });
  if (orders > 0) {
    return fail(`Bu xizmatda ${orders} ta buyurtma bor. Uni o'chirib bo'lmaydi, faqat yashirish mumkin`, 409);
  }

  await prisma.$transaction([
    prisma.review.deleteMany({ where: { serviceId: params.id } }),
    prisma.complaint.updateMany({ where: { serviceId: params.id }, data: { serviceId: null } }),
    prisma.service.delete({ where: { id: params.id } }),
  ]);
  return ok({ deleted: true });
}
