"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "number" | "date" | "textarea" | "select" | "file";
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  options?: { value: string; label: string }[];
};

type Props = {
  fields: Field[];
  endpoint: string;
  submitLabel: string;
  redirectTo: string;
  hidden?: Record<string, string>;
};

const INPUT =
  "w-full rounded-xl border border-dx-dark/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-dx-light focus:ring-2 focus:ring-dx-light/30";

export default function Form({ fields, endpoint, submitLabel, redirectTo, hidden }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError(null);
    setLoading(true);

    const hasFile = fields.some((f) => f.type === "file");
    let body: BodyInit;
    const headers: Record<string, string> = {};

    if (hasFile) {
      // Fayl bo'lsa multipart yuboriladi, aks holda JSON.
      const data = new FormData(form);
      Object.entries(hidden ?? {}).forEach(([k, v]) => data.set(k, v));
      body = data;
    } else {
      const data: Record<string, string> = {
        ...Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, String(value)])),
        ...hidden,
      };
      body = JSON.stringify(data);
      headers["content-type"] = "application/json";
    }

    try {
      const res = await fetch(endpoint, { method: "POST", headers, body });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Xatolik yuz berdi");
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {fields.map((field) => (
        <label key={field.name} className="block">
          <span className="mb-1.5 block text-sm font-medium">
            {field.label}
            {field.required && <span className="text-red-600"> *</span>}
          </span>
          {field.type === "textarea" ? (
            <textarea name={field.name} required={field.required} rows={4} placeholder={field.placeholder} defaultValue={field.defaultValue} className={INPUT} />
          ) : field.type === "select" ? (
            <select name={field.name} required={field.required} className={INPUT} defaultValue={field.defaultValue ?? field.options?.[0]?.value}>
              {field.options?.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          ) : field.type === "file" ? (
            <input
              name={field.name}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required={field.required}
              className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-dx-dark file:px-4 file:py-2 file:font-semibold file:text-white"
            />
          ) : (
            <input
              name={field.name}
              type={field.type ?? "text"}
              required={field.required}
              placeholder={field.placeholder}
              defaultValue={field.defaultValue}
              className={`${INPUT} min-w-0`}
            />
          )}
        </label>
      ))}

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-dx-dark px-6 py-3 font-semibold text-white transition hover:bg-dx-dark/90 disabled:opacity-60"
      >
        {loading ? "Yuborilmoqda..." : submitLabel}
      </button>
    </form>
  );
}
