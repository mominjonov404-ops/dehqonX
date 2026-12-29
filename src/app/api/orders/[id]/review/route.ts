import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

const schema = z.object({
  rating: z.coerce.number().int().min(1, "Bahoni tanlang").max(5, "Baho 1 dan 5 gacha bo'lsin"),
  comment: z.string().trim().max(1000).optional().transform((v) => v || undefined),
});

/** Fermer bajarilgan buyurtmaga bir marta baho beradi. Ijrochining o'rtacha bahosi qayta hisoblanadi. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireUser(["FARMER"]);
  if (!auth.user) return fail(auth.error, auth.status);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return fail("Buyurtma topilmadi", 404);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { review: true, service: { select: { id: true, providerId: true } } },
  });
  if (!order || order.farmerId !== auth.user.id) return fail("Buyurtma topilmadi", 404);
  if (order.status !== "COMPLETED") return fail("Baho faqat bajarilgan buyurtmaga beriladi", 409);
  if (order.review) return fail("Bu buyurtmaga baho allaqachon berilgan", 409);

  await prisma.review.create({
    data: {
      orderId: order.id,
      serviceId: order.service.id,
      authorId: auth.user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
  });

  const agg = await prisma.review.aggregate({
    where: { service: { providerId: order.service.providerId } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await prisma.serviceProvider.update({
    where: { id: order.service.providerId },
    data: {
      ratingAvg: Math.round((agg._avg.rating ?? 0) * 100) / 100,
      ratingCount: agg._count._all,
    },
  });

  return ok({ rated: true }, 201);
}
