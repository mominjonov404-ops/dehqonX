import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { ORDER_NEXT } from "@/lib/constants";

const schema = z.object({
  status: z.enum(["CONFIRMED", "REJECTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"], {
    errorMap: () => ({ message: "Noto'g'ri status" }),
  }),
});

/**
 * Buyurtma holatini o'zgartirish.
 * Fermer: faqat bekor qiladi. Ijrochi: o'z xizmatining buyurtmalarini boshqaradi. Admin: hammasini.
 * Har bir o'zgarish order_status_history'ga yoziladi.
 */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser();
  if (!auth.user) return fail(auth.error, auth.status);
  const user = auth.user;

  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Buyurtma topilmadi", 404);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const nextStatus = parsed.data.status;

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { service: { include: { provider: true } } },
  });
  if (!order) return fail("Buyurtma topilmadi", 404);

  const isFarmer = user.role === "FARMER" && order.farmerId === user.id;
  const isProvider = user.role === "PROVIDER" && order.service.provider.userId === user.id;
  const isAdmin = user.role === "ADMIN";

  if (!isFarmer && !isProvider && !isAdmin) return fail("Bu buyurtma sizga tegishli emas", 403);
  if (isFarmer && nextStatus !== "CANCELLED") return fail("Mijoz faqat buyurtmani bekor qilishi mumkin", 403);
  if (!ORDER_NEXT[order.status]?.includes(nextStatus)) {
    return fail("Bu holatdan bunday o'zgarish mumkin emas", 409);
  }

  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { status: nextStatus } }),
    prisma.orderStatusHistory.create({
      data: { orderId: order.id, fromStatus: order.status, toStatus: nextStatus, changedById: user.id },
    }),
  ]);

  return ok({ id: order.id, status: nextStatus });
}
