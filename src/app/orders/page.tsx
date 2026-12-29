import { redirect } from "next/navigation";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import ActionButton from "@/components/ActionButton";
import Form from "@/components/Form";
import { ORDER_ACTION_LABEL, ORDER_NEXT, ORDER_STATUS_LABEL } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Buyurtmalar" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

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
      review: { select: { id: true } },
      farmer: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold">Buyurtmalar</h1>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dx-dark/20 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold">Hozircha buyurtmalar yo'q</p>
          <p className="mt-2 text-sm text-dx-dark/70">
            {user.role === "FARMER" ? "Xizmatlar katalogidan buyurtma bering." : "Yangi buyurtmalar shu yerda ko'rinadi."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => {
            const allowed = ORDER_NEXT[o.status] ?? [];
            const actions = user.role === "FARMER" ? allowed.filter((s) => s === "CANCELLED") : allowed;
            return (
              <li key={o.id} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold">{o.service.title}</p>
                    <p className="mt-1 text-sm text-dx-dark/70">
                      Miqdor: {Number(o.quantity)} {o.service.priceUnit}
                      {o.scheduledAt && ` · Sana: ${o.scheduledAt.toLocaleDateString("uz-UZ")}`}
                    </p>
                    {user.role !== "FARMER" && (
                      <p className="mt-1 text-sm text-dx-dark/70">
                        Mijoz: {o.farmer.profile?.fullName ?? "—"}
                        {o.farmer.phone ? ` · ${o.farmer.phone}` : ""}
                        {o.farmer.email ? ` · ${o.farmer.email}` : ""}
                      </p>
                    )}
                    {o.note && <p className="mt-2 text-sm">{o.note}</p>}
                  </div>
                  <span className="rounded-full bg-dx-cream px-3 py-1 text-xs font-semibold">
                    {ORDER_STATUS_LABEL[o.status] ?? o.status}
                  </span>
                </div>

                {user.role === "FARMER" && o.status === "COMPLETED" && !o.review && (
                  <div className="mt-5 rounded-2xl bg-dx-cream p-4">
                    <p className="font-display font-bold">Xizmatni baholang</p>
                    <div className="mt-3">
                      <Form
                        endpoint={`/api/orders/${o.id}/review`}
                        redirectTo="/orders"
                        submitLabel="Bahoni yuborish"
                        fields={[
                          {
                            name: "rating",
                            label: "Baho",
                            type: "select",
                            required: true,
                            defaultValue: "5",
                            options: [
                              { value: "5", label: "5 — a'lo" },
                              { value: "4", label: "4 — yaxshi" },
                              { value: "3", label: "3 — o'rtacha" },
                              { value: "2", label: "2 — qoniqarsiz" },
                              { value: "1", label: "1 — yomon" },
                            ],
                          },
                          { name: "comment", label: "Izoh", type: "textarea" },
                        ]}
                      />
                    </div>
                  </div>
                )}

                {actions.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {actions.map((s) => (
                      <ActionButton
                        key={s}
                        url={`/api/orders/${o.id}`}
                        method="PATCH"
                        body={{ status: s }}
                        label={ORDER_ACTION_LABEL[s] ?? s}
                        variant={s === "CANCELLED" || s === "REJECTED" ? "ghost" : "primary"}
                        confirmText={s === "CANCELLED" || s === "REJECTED" ? "Ishonchingiz komilmi?" : undefined}
                      />
                    ))}
                  </div>
                )}

                <details className="mt-4 text-sm">
                  <summary className="cursor-pointer font-semibold text-dx-dark/70 hover:text-dx-dark">Shikoyat yuborish</summary>
                  <div className="mt-3">
                    <Form
                      endpoint="/api/complaints"
                      redirectTo="/orders"
                      submitLabel="Shikoyatni yuborish"
                      hidden={{ orderId: o.id }}
                      fields={[{ name: "reason", label: "Shikoyat matni (kamida 10 belgi)", type: "textarea", required: true }]}
                    />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
