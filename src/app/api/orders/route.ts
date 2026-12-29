import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";

/** Rolga qarab buyurtmalar: fermer o'zinikini, ijrochi o'z xizmatlariga kelganini, admin hammasini ko'radi. */
export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return fail(auth.error, auth.status);
  const user = auth.user;

  const where: Prisma.OrderWhereInput =
    user.role === "ADMIN"
      ? {}
      : user.role === "PROVIDER"
        ? { service: { provider: { userId: user.id } } }
        : { farmerId: user.id };

  const orders = await prisma.order.findMany({
    where,
    include: {
      service: { select: { id: true, title: true, priceUnit: true } },
      farmer: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return ok(orders);
}

const createSchema = z.object({
  serviceId: z.string().uuid("Xizmat topilmadi"),
  quantity: z.coerce.number().positive("Miqdor musbat bo'lsin").max(1_000_000),
  fieldAreaNote: z.string().trim().max(300).optional().transform((v) => v || undefined),
  scheduledAt: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? new Date(v) : undefined))
    .refine((d) => !d || !Number.isNaN(d.getTime()), "Sana noto'g'ri"),
  note: z.string().trim().max(1000).optional().transform((v) => v || undefined),
});

/** Fermer buyurtma yuboradi. Buyurtma NEW holatida boshlanadi va tarixga yoziladi. */
export async function POST(req: Request) {
  const auth = await requireUser(["FARMER"]);
  if (!auth.user) return fail(auth.error, auth.status);

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const data = parsed.data;

  const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
  if (!service || service.status !== "APPROVED") return fail("Xizmat topilmadi yoki hozir mavjud emas", 404);

  const order = await prisma.order.create({
    data: {
      serviceId: data.serviceId,
      farmerId: auth.user.id,
      quantity: data.quantity,
      fieldAreaNote: data.fieldAreaNote,
      scheduledAt: data.scheduledAt,
      note: data.note,
      status: "NEW",
      history: { create: { toStatus: "NEW", changedById: auth.user.id } },
    },
  });

  return ok({ id: order.id, status: order.status }, 201);
}
