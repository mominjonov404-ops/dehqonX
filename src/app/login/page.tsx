import Link from "next/link";
import type { Metadata } from "next";
import Form from "@/components/Form";

export const metadata: Metadata = { title: "Kirish" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="font-display text-2xl font-extrabold">Tizimga kirish</h1>
      <p className="mt-1 text-sm text-dx-dark/70">Email yoki telefon raqam va parol.</p>
      <div className="mt-6">
        <Form
          endpoint="/api/auth/login"
          redirectTo="/"
          submitLabel="Kirish"
          fields={[
            { name: "login", label: "Email yoki telefon", required: true, placeholder: "you@example.com" },
            { name: "password", label: "Parol", type: "password", required: true },
          ]}
        />
      </div>
      <p className="mt-6 text-center text-sm">
        Hisobingiz yo'qmi?{" "}
        <Link href="/register" className="font-semibold text-dx-dark underline-offset-4 hover:underline">
          Ro'yxatdan o'ting
        </Link>
      </p>
    </div>
  );
}
