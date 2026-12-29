import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Form from "@/components/Form";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  if (!UUID.test(params.id)) return { title: "Xizmat topilmadi" };
  const service = await prisma.service.findFirst({ where: { id: params.id, status: "APPROVED" }, select: { title: true } });
  return { title: service?.title ?? "Xizmat topilmadi" };
}

export default async function ServicePage({ params }: { params: { id: string } }) {
  if (!UUID.test(params.id)) notFound();

  const [service, user] = await Promise.all([
    prisma.service.findFirst({
      where: { id: params.id, status: "APPROVED" },
      include: {
        category: true,
        district: { include: { region: true } },
        provider: { select: { businessName: true, description: true, ratingAvg: true, ratingCount: true } },
      },
    }),
    getCurrentUser(),
  ]);
  if (!service) notFound();

  const reviews = await prisma.review.findMany({
    where: { serviceId: service.id },
    include: { author: { select: { profile: { select: { fullName: true } } } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const facts = [
    { label: "Kategoriya", value: service.category.nameUz },
    { label: "Hudud", value: `${service.district.region.name}, ${service.district.name}` },
    { label: "Narx birligi", value: service.priceUnit },
    { label: "E'lon sanasi", value: service.createdAt.toLocaleDateString("uz-UZ") },
    {
      label: "Ijrochi reytingi",
      value: service.provider.ratingCount > 0
        ? `${Number(service.provider.ratingAvg).toFixed(1)} (${service.provider.ratingCount} ta baho)`
        : "Hali baholanmagan",
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <article className="space-y-8">
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {service.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={service.imageUrl} alt={service.title} className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/9] w-full items-center justify-center bg-dx-cream text-dx-dark/50">
              Rasm yuklanmagan
            </div>
          )}
          <div className="p-8">
            <span className="inline-block rounded-full bg-dx-light/15 px-3 py-1 text-xs font-semibold">
              {service.category.nameUz}
            </span>
            <h1 data-reveal className="font-display mt-4 text-3xl font-extrabold leading-tight">{service.title}</h1>
            <p data-reveal className="font-display mt-5 text-3xl font-extrabold">
              {Number(service.priceAmount).toLocaleString("en-US")}
              <span className="text-base font-medium text-dx-dark/60"> so'm / {service.priceUnit}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-3xl bg-white p-8 shadow-sm sm:grid-cols-2" data-stagger>
          {facts.map((f) => (
            <div key={f.label} className="rounded-2xl bg-dx-cream p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-dx-dark/60">{f.label}</p>
              <p className="mt-1 font-semibold">{f.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm" data-reveal>
          <h2 className="font-display text-xl font-bold">Xizmat haqida</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-dx-dark/80">{service.description}</p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm" data-reveal>
          <h2 className="font-display text-xl font-bold">Baholar</h2>
          {reviews.length === 0 ? (
            <p className="mt-3 text-sm text-dx-dark/70">Hali baholar yo'q.</p>
          ) : (
            <ul className="mt-4 divide-y divide-dx-dark/10">
              {reviews.map((r) => (
                <li key={r.id} className="py-4">
                  <p className="font-semibold">
                    {"★".repeat(r.rating)}
                    <span className="text-dx-dark/30">{"★".repeat(5 - r.rating)}</span>
                    <span className="ml-2 text-sm font-medium text-dx-dark/60">{r.author.profile?.fullName ?? "Fermer"}</span>
                  </p>
                  {r.comment && <p className="mt-1 text-sm text-dx-dark/80">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm" data-reveal>
          <h2 className="font-display text-xl font-bold">Xizmat ko'rsatuvchi</h2>
          <p className="mt-3 font-semibold">{service.provider.businessName}</p>
          {service.provider.description && (
            <p className="mt-1 text-sm text-dx-dark/70">{service.provider.description}</p>
          )}
        </div>
      </article>

      <aside className="h-fit rounded-3xl bg-white p-8 shadow-sm lg:sticky lg:top-24" data-reveal>
        <h2 className="font-display text-xl font-bold">Buyurtma berish</h2>
        {!user ? (
          <p className="mt-3 text-sm text-dx-dark/70">
            Buyurtma berish uchun{" "}
            <Link href="/login" className="font-semibold text-dx-dark underline">kiring</Link>.
          </p>
        ) : user.role !== "FARMER" ? (
          <p className="mt-3 text-sm text-dx-dark/70">Buyurtma faqat fermer hisobidan beriladi.</p>
        ) : (
          <div className="mt-5">
            <Form
              endpoint="/api/orders"
              redirectTo="/orders"
              submitLabel="Buyurtma yuborish"
              hidden={{ serviceId: service.id }}
              fields={[
                { name: "quantity", label: `Miqdor (${service.priceUnit})`, type: "number", required: true },
                { name: "scheduledAt", label: "Qulay sana", type: "date" },
                { name: "fieldAreaNote", label: "Maydon joylashuvi / izoh" },
                { name: "note", label: "Qo'shimcha izoh", type: "textarea" },
              ]}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
