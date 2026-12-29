import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

const schema = z.object({
  orderId: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  serviceId: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
  reason: z.string().trim().min(10, "Shikoyat kamida 10 belgi bo'lsin").max(2000),
});

/**
 * Shikoyat yuborish. Buyurtma bo'yicha shikoyat faqat shu buyurtma ishtirokchilari (fermer yoki ijrochi) yuboradi.
 */
export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.user) return fail(auth.error, auth.status);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const { orderId, serviceId, reason } = parsed.data;

  if (!orderId && !serviceId) return fail("Shikoyat qaysi buyurtma yoki xizmatga tegishli ekanini ko'rsating");

  if (orderId) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { service: { include: { provider: true } } },
    });
    const isParticipant =
      order && (order.farmerId === auth.user.id || order.service.provider.userId === auth.user.id);
    if (!order || (!isParticipant && auth.user.role !== "ADMIN")) return fail("Buyurtma topilmadi", 404);
  }

  if (serviceId) {
    const service = await prisma.service.findUnique({ where: { id: serviceId }, select: { id: true } });
    if (!service) return fail("Xizmat topilmadi", 404);
  }

  const complaint = await prisma.complaint.create({
    data: { authorId: auth.user.id, orderId, serviceId, reason, status: "OPEN" },
  });
  return ok({ id: complaint.id }, 201);
}
