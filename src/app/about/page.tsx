import type { Metadata } from "next";
import { getSetting, type LegalText } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Biz haqimizda" };

export default async function AboutPage() {
  const { text } = (await getSetting("about")) as LegalText;
  return (
    <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <h1 className="font-display text-3xl font-extrabold">Biz haqimizda</h1>
      <p className="mt-2 text-dx-dark/70">DehqonX: qishloq xo'jaligi xizmatlari uchun yagona raqamli platforma.</p>
      {text ? (
        <div className="mt-6 whitespace-pre-line leading-relaxed text-dx-dark/85">{text}</div>
      ) : (
        <p className="mt-6 text-dx-dark/70">Matn hali joylanmagan.</p>
      )}
    </article>
  );
}
