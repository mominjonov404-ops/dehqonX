import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import ActionButton from "@/components/ActionButton";
import Form from "@/components/Form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin panel" };

const SERVICE_STATUS: Record<string, string> = {
  PENDING: "Tasdiq kutmoqda",
  APPROVED: "Faol",
  REJECTED: "Rad etilgan",
  HIDDEN: "Yashirilgan",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") notFound();

  const [usersCount, providersCount, servicesCount, ordersCount, services, recentUsers, complaints] = await Promise.all([
    prisma.user.count(),
    prisma.serviceProvider.count(),
    prisma.service.count({ where: { status: "APPROVED" } }),
    prisma.order.count(),
    prisma.service.findMany({
      include: { category: true, provider: { select: { businessName: true } } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
    }),
    prisma.user.findMany({
      include: { profile: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.complaint.findMany({
      where: { status: { in: ["OPEN", "IN_REVIEW"] } },
      include: {
        author: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
        service: { select: { title: true } },
      },
      orderBy: { createdAt: "asc" },
      take: 50,
    }),
  ]);

  const pending = services.filter((s) => s.status === "PENDING").length;
  const stats = [
    { label: "Foydalanuvchilar", value: usersCount },
    { label: "Xizmat ko'rsatuvchilar", value: providersCount },
    { label: "Faol xizmatlar", value: servicesCount },
    { label: "Buyurtmalar", value: ordersCount },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">Admin panel</h1>
        <Link href="/admin/settings" className="rounded-full bg-dx-dark px-5 py-2 text-sm font-semibold text-white hover:bg-dx-dark/90">
          Sayt sozlamalari
        </Link>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs text-dx-dark/70 sm:text-sm">{s.label}</p>
            <p className="font-display mt-2 text-2xl font-extrabold sm:text-3xl">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold">
          Xizmatlar <span className="text-sm font-medium text-dx-dark/60">({pending} ta tasdiq kutmoqda)</span>
        </h2>
        {services.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-dx-dark/70">Hozircha xizmatlar yo'q.</p>
        ) : (
          <ul className="space-y-3">
            {services.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{s.title}</p>
                  <p className="text-sm text-dx-dark/70">
                    {s.category.nameUz} · {s.provider.businessName} · {Number(s.priceAmount).toLocaleString("en-US")} so'm/{s.priceUnit}
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-dx-cream px-2.5 py-0.5 text-xs font-semibold">
                    {SERVICE_STATUS[s.status] ?? s.status}
                  </span>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {s.status !== "APPROVED" && (
                    <ActionButton url={`/api/admin/services/${s.id}`} method="PATCH" body={{ status: "APPROVED" }} label="Yoqish" />
                  )}
                  {s.status === "PENDING" && (
                    <ActionButton url={`/api/admin/services/${s.id}`} method="PATCH" body={{ status: "REJECTED" }} label="Rad etish" variant="ghost" confirmText="Xizmatni rad etasizmi?" />
                  )}
                  <ActionButton url={`/api/admin/services/${s.id}/delete`} label="Butunlay o'chirish" variant="danger" confirmText="Xizmat butunlay o'chiriladi. Davom etasizmi?" />
                  {s.status === "APPROVED" && (
                    <ActionButton url={`/api/admin/services/${s.id}`} method="PATCH" body={{ status: "HIDDEN" }} label="O'chirish" variant="ghost" confirmText="Xizmat katalogdan yashirilsinmi?" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold">
          Shikoyatlar <span className="text-sm font-medium text-dx-dark/60">({complaints.length} ta ochiq)</span>
        </h2>
        {complaints.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-dx-dark/70">Ochiq shikoyatlar yo'q.</p>
        ) : (
          <ul className="space-y-4">
            {complaints.map((c) => (
              <li key={c.id} className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                <p className="text-sm text-dx-dark/70">
                  {c.author.profile?.fullName ?? "Foydalanuvchi"} · {c.author.phone ?? c.author.email}
                  {c.service && ` · Xizmat: ${c.service.title}`}
                </p>
                <p className="mt-2 whitespace-pre-line">{c.reason}</p>
                <div className="mt-4">
                  <Form
                    endpoint={`/api/admin/complaints/${c.id}`}
                    redirectTo="/admin"
                    submitLabel="Saqlash"
                    fields={[
                      {
                        name: "status",
                        label: "Holat",
                        type: "select",
                        defaultValue: c.status,
                        options: [
                          { value: "IN_REVIEW", label: "Ko'rib chiqilmoqda" },
                          { value: "RESOLVED", label: "Hal qilindi" },
                          { value: "DISMISSED", label: "Rad etildi" },
                        ],
                      },
                      { name: "resolution", label: "Natija izohi", type: "textarea", defaultValue: c.resolution ?? "" },
                    ]}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold">Foydalanuvchilar</h2>
        <ul className="divide-y divide-dx-dark/10 rounded-2xl bg-white shadow-sm">
          {recentUsers.map((u) => (
            <li key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <p className="truncate font-semibold">{u.profile?.fullName ?? "Noma'lum"}</p>
                <p className="truncate text-sm text-dx-dark/70">
                  {u.role} · {u.email ?? u.phone} · {u.createdAt.toLocaleDateString("uz-UZ")}
                  {u.status === "BLOCKED" && " · bloklangan"}
                </p>
              </div>
              {u.role !== "ADMIN" && (
                u.status === "ACTIVE" ? (
                  <ActionButton url={`/api/admin/users/${u.id}`} method="PATCH" body={{ status: "BLOCKED" }} label="Bloklash" variant="danger" confirmText="Foydalanuvchini bloklaysizmi?" />
                ) : (
                  <ActionButton url={`/api/admin/users/${u.id}`} method="PATCH" body={{ status: "ACTIVE" }} label="Blokdan chiqarish" variant="ghost" />
                )
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
