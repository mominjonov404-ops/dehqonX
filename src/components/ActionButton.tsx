"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  url: string;
  label: string;
  method?: "POST" | "PATCH";
  body?: Record<string, unknown>;
  variant?: "primary" | "ghost" | "danger";
  redirectTo?: string;
  confirmText?: string;
};

const STYLES = {
  primary: "bg-dx-dark text-white hover:bg-dx-dark/90",
  ghost: "border border-dx-dark/15 text-dx-dark hover:bg-dx-dark/5",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export default function ActionButton({
  url,
  label,
  method = "POST",
  body,
  variant = "primary",
  redirectTo,
  confirmText,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (confirmText && !window.confirm(confirmText)) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Xatolik yuz berdi");
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={run}
        disabled={loading}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${STYLES[variant]}`}
      >
        {loading ? "Kuting..." : label}
      </button>
      {error && <span role="alert" className="mt-1 text-xs text-red-600">{error}</span>}
    </span>
  );
}
