import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import RegionPicker from "@/components/RegionPicker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Xizmatlar katalogi",
  description: "Yer haydash, sug'orish, hosil yig'ish va boshqa agroxizmatlarni toping va buyurtma bering.",
};

type Props = { searchParams: { q?: string; category?: string; region?: string } };

const IDS = /^\d+$/;

export default async function HomePage({ searchParams }: Props) {
  const q = searchParams.q?.trim() ?? "";
  const categoryId = IDS.test(searchParams.category ?? "") ? Number(searchParams.category) : undefined;
  const regionId = IDS.test(searchParams.region ?? "") ? Number(searchParams.region) : undefined;

  const [services, categories, regions] = await Promise.all([
    prisma.service.findMany({
      where: {
        status: "APPROVED",
        ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(regionId ? { district: { regionId } } : {}),
      },
      include: {
        category: true,
        district: { include: { region: true } },
        provider: { select: { businessName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.serviceCategory.findMany({ where: { isActive: true }, orderBy: { id: "asc" } }),
    prisma.region.findMany({ orderBy: { name: "asc" } }),
  ]);

  // Kategoriya havolalari: joriy filtrlarni saqlab, faqat kategoriyani o'zgartiradi
  const linkFor = (cat?: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (regionId) p.set("region", String(regionId));
    if (cat) p.set("category", String(cat));
    const s = p.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-dx-dark p-6 text-white sm:p-10">
        <p className="text-sm font-medium text-dx-light">Bo'stondan butun O'zbekistonga</p>
        <h1 className="font-display mt-2 text-2xl font-extrabold leading-tight sm:text-4xl">
          Qishloq xo'jaligi xizmatlari bir joyda
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
          Yer haydash, sug'orish, hosil yig'ish. Narxni solishtiring va buyurtma bering.
        </p>
      </section>

      <form method="GET" action="/" className="sticky top-[60px] z-20 -mx-4 bg-dx-cream/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:p-0">
        <div className="grid gap-2 sm:grid-cols-[1fr_260px_auto]">
          <input
            name="q"
            defaultValue={q}
            placeholder="Xizmat nomini yozing"
            className="min-w-0 rounded-xl border border-dx-dark/15 bg-white px-4 py-3 text-sm outline-none focus:border-dx-light focus:ring-2 focus:ring-dx-light/30"
          />
          <RegionPicker regions={regions} initial={regionId ? String(regionId) : ""} />
          <button type="submit" className="rounded-xl bg-dx-dark px-6 py-3 text-sm font-semibold text-white transition hover:bg-dx-dark/90">
            Qidirish
          </button>
          {categoryId && <input type="hidden" name="category" value={categoryId} />}
        </div>
      </form>

      <nav aria-label="Kategoriyalar" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link href={linkFor()} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${!categoryId ? "border-dx-dark bg-dx-dark text-white" : "border-dx-dark/15 bg-white hover:border-dx-light"}`}>
          Barchasi
        </Link>
        {categories.map((c) => (
          <Link key={c.id} href={linkFor(c.id)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${categoryId === c.id ? "border-dx-dark bg-dx-dark text-white" : "border-dx-dark/15 bg-white hover:border-dx-light"}`}>
            {c.nameUz}
          </Link>
        ))}
      </nav>

      <p className="text-sm text-dx-dark/60">{services.length} ta xizmat topildi</p>

      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dx-dark/20 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold">Hozircha tasdiqlangan xizmatlar yo'q</p>
          <p className="mt-2 text-sm text-dx-dark/70">Filtrni o'zgartirib ko'ring yoki keyinroq qaytib keling.</p>
        </div>
      ) : (
        <ul data-stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {services.map((s) => (
            <li key={s.id} className="min-w-0">
              <Link href={`/service/${s.id}`} className="dx-card flex h-full flex-col overflow-hidden rounded-2xl bg-white">
                {s.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.imageUrl} alt={s.title} loading="lazy" className="aspect-square w-full object-cover" />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center bg-dx-cream text-xs text-dx-dark/50">Rasm yo'q</div>
                )}
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <p className="font-display text-base font-extrabold leading-tight">
                    {Number(s.priceAmount).toLocaleString("en-US")}
                    <span className="text-xs font-medium text-dx-dark/60"> so'm/{s.priceUnit}</span>
                  </p>
                  <h2 className="line-clamp-2 text-sm font-medium leading-snug">{s.title}</h2>
                  <p className="mt-auto truncate pt-2 text-xs text-dx-dark/60">
                    {s.district.region.name}
                  </p>
                  <p className="truncate text-xs text-dx-dark/60">{s.provider.businessName}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
