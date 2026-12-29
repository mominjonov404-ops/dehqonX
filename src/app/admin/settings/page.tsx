import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getSetting, type Contact, type LegalText, type Monetization } from "@/lib/settings";
import Form from "@/components/Form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sayt sozlamalari" };

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") notFound();

  const [terms, privacy, about, contact, money] = await Promise.all([
    getSetting("legal_terms") as Promise<LegalText>,
    getSetting("legal_privacy") as Promise<LegalText>,
    getSetting("about") as Promise<LegalText>,
    getSetting("contact") as Promise<Contact>,
    getSetting("monetization") as Promise<Monetization>,
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Sayt sozlamalari</h1>
        <p className="mt-1 text-sm text-dx-dark/70">Bu yerdagi o'zgarishlar saytda darhol ko'rinadi.</p>
      </div>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold">Narx va pullik xizmat</h2>
        <p className="text-sm text-dx-dark/70">
          Bu sozlamalar saqlanadi va boshqariladi. Pullik xizmatni amalda cheklash (to'lov tekshiruvi) keyingi bosqichda ulanadi.
        </p>
        <Form
          endpoint="/api/admin/settings/monetization"
          redirectTo="/admin/settings"
          submitLabel="Narxlarni saqlash"
          fields={[
            {
              name: "paidServicesEnabled",
              label: "Pullik xizmat yoqilganmi?",
              type: "select",
              defaultValue: money.paidServicesEnabled ? "yes" : "no",
              options: [
                { value: "no", label: "Yo'q (o'chiq)" },
                { value: "yes", label: "Ha (yoqilgan)" },
              ],
            },
            { name: "monthlyPrice", label: "Oylik obuna narxi (so'm)", type: "number", defaultValue: String(money.monthlyPrice) },
            { name: "freeListingLimit", label: "Bepul e'lonlar soni", type: "number", defaultValue: String(money.freeListingLimit) },
            { name: "perListingPrice", label: "Har bir qo'shimcha e'lon narxi (so'm)", type: "number", defaultValue: String(money.perListingPrice) },
          ]}
        />
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold">Aloqa ma'lumotlari</h2>
        <p className="text-sm text-dx-dark/70">Saytning pastki qismida va "Aloqa" sahifasida ko'rinadi.</p>
        <Form
          endpoint="/api/admin/settings/contact"
          redirectTo="/admin/settings"
          submitLabel="Aloqani saqlash"
          fields={[
            { name: "phone", label: "Telefon", type: "tel", defaultValue: contact.phone, placeholder: "+998 71 000 00 00" },
            { name: "email", label: "Email", type: "email", defaultValue: contact.email, placeholder: "info@example.com" },
            { name: "address", label: "Manzil", defaultValue: contact.address },
            { name: "telegram", label: "Telegram", defaultValue: contact.telegram, placeholder: "@dehqonx" },
          ]}
        />
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold">Biz haqimizda</h2>
        <p className="text-sm text-dx-dark/70">"Biz haqimizda" sahifasida ko'rinadigan matn.</p>
        <Form
          endpoint="/api/admin/settings/about"
          redirectTo="/admin/settings"
          submitLabel="Matnni saqlash"
          fields={[{ name: "text", label: "Matn", type: "textarea", defaultValue: about.text }]}
        />
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold">Foydalanish shartlari</h2>
        <p className="text-sm text-dx-dark/70">Matnni o'zingiz kiriting. Yuridik tekshiruvdan o'tkazish tavsiya etiladi.</p>
        <Form
          endpoint="/api/admin/settings/legal_terms"
          redirectTo="/admin/settings"
          submitLabel="Shartlarni saqlash"
          fields={[{ name: "text", label: "Matn", type: "textarea", defaultValue: terms.text }]}
        />
      </section>

      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-xl font-bold">Maxfiylik siyosati</h2>
        <p className="text-sm text-dx-dark/70">Matnni o'zingiz kiriting. Yuridik tekshiruvdan o'tkazish tavsiya etiladi.</p>
        <Form
          endpoint="/api/admin/settings/legal_privacy"
          redirectTo="/admin/settings"
          submitLabel="Siyosatni saqlash"
          fields={[{ name: "text", label: "Matn", type: "textarea", defaultValue: privacy.text }]}
        />
      </section>
    </div>
  );
}
