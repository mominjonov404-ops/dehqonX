import type { Metadata } from "next";
import { getSetting, type LegalText } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Maxfiylik siyosati" };

export default async function PrivacyPage() {
  const { text } = (await getSetting("legal_privacy")) as LegalText;
  return (
    <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="font-display text-3xl font-extrabold">Maxfiylik siyosati</h1>
      {text ? (
        <div className="mt-6 whitespace-pre-line leading-relaxed text-dx-dark/85">{text}</div>
      ) : (
        <p className="mt-6 text-dx-dark/70">Matn hali joylanmagan.</p>
      )}
    </article>
  );
}
