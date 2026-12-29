import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Form from "@/components/Form";
import { PRICE_UNITS } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yangi xizmat" };

export default async function NewServicePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "PROVIDER") redirect("/");

  const [categories, districts] = await Promise.all([
    prisma.serviceCategory.findMany({ where: { isActive: true }, orderBy: { id: "asc" } }),
    prisma.district.findMany({ include: { region: true }, orderBy: [{ regionId: "asc" }, { name: "asc" }] }),
  ]);

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="font-display text-2xl font-extrabold">Yangi xizmat e'lon qilish</h1>
      <p className="mt-1 text-sm text-dx-dark/70">
        Xizmat administrator tomonidan tekshirilgandan keyin katalogda ko'rinadi.
      </p>
      <div className="mt-6">
        <Form
          endpoint="/api/services"
          redirectTo="/orders"
          submitLabel="E'lon qilish"
          fields={[
            { name: "title", label: "Xizmat nomi", required: true, placeholder: "Masalan: Traktorda yer haydash" },
            {
              name: "categoryId",
              label: "Kategoriya",
              type: "select",
              required: true,
              options: categories.map((c) => ({ value: String(c.id), label: c.nameUz })),
            },
            {
              name: "districtId",
              label: "Hudud",
              type: "select",
              required: true,
              options: districts.map((d) => ({ value: String(d.id), label: `${d.region.name} — ${d.name}` })),
            },
            { name: "priceAmount", label: "Narx (so'm)", type: "number", required: true },
            { name: "priceUnit", label: "Narx birligi", type: "select", required: true, options: PRICE_UNITS },
            { name: "description", label: "Tavsif", type: "textarea", required: true, placeholder: "Xizmat haqida qisqacha" },
            { name: "image", label: "Rasm (ixtiyoriy, JPG/PNG/WEBP, 3 MB gacha)", type: "file" },
          ]}
        />
      </div>
    </div>
  );
}
