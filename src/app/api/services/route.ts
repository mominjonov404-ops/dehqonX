import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { uploadServiceImage } from "@/lib/storage";

/** Ochiq katalog: faqat admin tomonidan tasdiqlangan xizmatlar. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const category = req.nextUrl.searchParams.get("category");
  const categoryId = category && /^\d+$/.test(category) ? Number(category) : undefined;

  const services = await prisma.service.findMany({
    where: {
      status: "APPROVED",
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
      ...(categoryId ? { categoryId } : {}),
    },
    include: {
      category: { select: { nameUz: true } },
      district: { select: { name: true, region: { select: { name: true } } } },
      provider: { select: { businessName: true, ratingAvg: true, ratingCount: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return ok(services);
}

const createSchema = z.object({
  title: z.string().trim().min(3, "Sarlavha kamida 3 belgi bo'lsin").max(120),
  description: z.string().trim().min(10, "Tavsif kamida 10 belgi bo'lsin").max(2000),
  categoryId: z.coerce.number().int().positive("Kategoriyani tanlang"),
  districtId: z.coerce.number().int().positive("Hududni tanlang"),
  priceAmount: z.coerce.number().positive("Narx musbat bo'lsin").max(999_999_999),
  priceUnit: z.enum(["gektar", "soat", "tonna", "kg", "reys"], {
    errorMap: () => ({ message: "Narx birligini tanlang" }),
  }),
});

/**
 * Xizmat ko'rsatuvchi xizmat e'lon qiladi. Rasm ixtiyoriy (multipart/form-data).
 * Yangi xizmat admin tasdig'ini kutadi.
 */
export async function POST(req: Request) {
  const auth = await requireUser(["PROVIDER"]);
  if (!auth.user) return fail(auth.error, auth.status);

  const provider = await prisma.serviceProvider.findUnique({ where: { userId: auth.user.id } });
  if (!provider) return fail("Xizmat ko'rsatuvchi profili topilmadi", 404);

  const contentType = req.headers.get("content-type") ?? "";
  let raw: Record<string, unknown>;
  let image: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) return fail("Ma'lumot noto'g'ri yuborilgan");
    raw = Object.fromEntries(Array.from(form.entries()).filter(([, v]) => typeof v === "string"));
    const file = form.get("image");
    if (file instanceof File && file.size > 0) image = file;
  } else {
    raw = (await req.json().catch(() => null)) ?? {};
  }

  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) return fail(zodMessage(parsed.error));

  try {
    const imageUrl = image ? await uploadServiceImage(image) : null;
    const service = await prisma.service.create({
      data: { ...parsed.data, providerId: provider.id, status: "PENDING", imageUrl },
    });
    return ok({ id: service.id, status: service.status }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return fail("Tanlangan kategoriya yoki hudud topilmadi", 400);
    }
    if (error instanceof Error && !(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return fail(error.message, 400);
    }
    throw error;
  }
}
