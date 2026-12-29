import Link from "next/link";
import type { Metadata } from "next";
import Form from "@/components/Form";
import { ROLE_OPTIONS } from "@/lib/constants";

export const metadata: Metadata = { title: "Ro'yxatdan o'tish" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="font-display text-2xl font-extrabold">Ro'yxatdan o'tish</h1>
      <p className="mt-1 text-sm text-dx-dark/70">Email yoki telefon raqamdan bittasi majburiy.</p>
      <div className="mt-6">
        <Form
          endpoint="/api/auth/register"
          redirectTo="/"
          submitLabel="Ro'yxatdan o'tish"
          fields={[
            { name: "role", label: "Kim sifatida ro'yxatdan o'tasiz?", type: "select", required: true, options: ROLE_OPTIONS },
            { name: "fullName", label: "Ism va familiya", required: true },
            { name: "businessName", label: "Biznes yoki xizmat nomi (xizmat ko'rsatuvchi bo'lsangiz)" },
            { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
            { name: "phone", label: "Telefon", type: "tel", placeholder: "+998901234567" },
            { name: "password", label: "Parol (kamida 8 belgi)", type: "password", required: true },
          ]}
        />
      </div>
      <p className="mt-6 text-center text-sm">
        Hisobingiz bormi?{" "}
        <Link href="/login" className="font-semibold text-dx-dark underline-offset-4 hover:underline">
          Kiring
        </Link>
      </p>
    </div>
  );
}
