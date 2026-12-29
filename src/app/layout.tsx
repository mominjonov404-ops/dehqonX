import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import ActionButton from "@/components/ActionButton";
import Motion from "@/components/Motion";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DehqonX", template: "%s · DehqonX" },
  icons: { icon: "/icon.png", apple: "/icon.png" },
  description:
    "DehqonX: qishloq xo'jaligi xizmatlari uchun yagona raqamli platforma. Bo'stondan butun O'zbekistonga.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#123B2A",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="uz" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen overflow-x-hidden bg-dx-cream font-sans text-dx-dark antialiased">
        <header className="sticky top-0 z-30 border-b border-dx-dark/10 bg-white/95 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="DehqonX bosh sahifa">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="DehqonX" className="h-9 w-9 rounded-lg object-cover" />
              <span className="font-display text-lg font-extrabold tracking-tight">DehqonX</span>
            </Link>
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-2 text-sm font-medium">
              <Link href="/" className="whitespace-nowrap transition hover:text-dx-light">Xizmatlar</Link>
              {user ? (
                <>
                  <Link href="/orders" className="whitespace-nowrap transition hover:text-dx-light">Buyurtmalar</Link>
                  {user.role === "PROVIDER" && (
                    <Link href="/service/new" className="whitespace-nowrap transition hover:text-dx-light">E'lon berish</Link>
                  )}
                  {user.role === "ADMIN" && (
                    <>
                      <Link href="/admin" className="whitespace-nowrap transition hover:text-dx-light">Admin</Link>
                      <Link href="/admin/settings" className="whitespace-nowrap transition hover:text-dx-light">Sozlamalar</Link>
                    </>
                  )}
                  <ActionButton url="/api/auth/logout" label="Chiqish" variant="ghost" redirectTo="/" />
                </>
              ) : (
                <>
                  <Link href="/login" className="whitespace-nowrap rounded-full border border-dx-dark/15 px-3 py-2 transition hover:border-dx-light hover:text-dx-light">
                    Kirish
                  </Link>
                  <Link href="/register" className="whitespace-nowrap rounded-full bg-dx-dark px-3 py-2 text-white transition hover:bg-dx-dark/90">
                    Ro'yxatdan o'tish
                  </Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">{children}</main>
        <Footer />
        <Motion />
      </body>
    </html>
  );
}
