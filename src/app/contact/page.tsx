import type { Metadata } from "next";
import { getSetting, type Contact } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Aloqa" };

export default async function ContactPage() {
  const c = (await getSetting("contact")) as Contact;
  const rows = [
    { label: "Telefon", value: c.phone, href: c.phone ? `tel:${c.phone.replace(/\s/g, "")}` : undefined },
    { label: "Email", value: c.email, href: c.email ? `mailto:${c.email}` : undefined },
    { label: "Telegram", value: c.telegram, href: undefined },
    { label: "Manzil", value: c.address, href: undefined },
  ].filter((r) => r.value);

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="font-display text-3xl font-extrabold">Aloqa</h1>
      {rows.length === 0 ? (
        <p className="mt-6 text-dx-dark/70">Aloqa ma'lumotlari hali kiritilmagan.</p>
      ) : (
        <dl className="mt-6 divide-y divide-dx-dark/10">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-col gap-1 py-4 sm:flex-row sm:justify-between">
              <dt className="text-sm text-dx-dark/60">{r.label}</dt>
              <dd className="font-semibold">
                {r.href ? <a href={r.href} className="hover:text-dx-light">{r.value}</a> : r.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
