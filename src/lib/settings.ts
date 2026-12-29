import { z } from "zod";
import { prisma } from "./db";

export const SETTING_KEYS = ["legal_terms", "legal_privacy", "about", "contact", "monetization"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export type LegalText = { text: string };
export type Contact = { phone: string; email: string; address: string; telegram: string };
export type Monetization = {
  paidServicesEnabled: boolean;
  monthlyPrice: number;
  freeListingLimit: number;
  perListingPrice: number;
};

export const DEFAULTS: { [K in SettingKey]: unknown } = {
  legal_terms: { text: "" } satisfies LegalText,
  legal_privacy: { text: "" } satisfies LegalText,
  about: { text: "" } satisfies LegalText,
  contact: { phone: "", email: "", address: "", telegram: "" } satisfies Contact,
  monetization: {
    paidServicesEnabled: false,
    monthlyPrice: 0,
    freeListingLimit: 3,
    perListingPrice: 0,
  } satisfies Monetization,
};

export const SETTING_SCHEMAS: Record<SettingKey, z.ZodTypeAny> = {
  legal_terms: z.object({ text: z.string().max(50_000) }),
  legal_privacy: z.object({ text: z.string().max(50_000) }),
  about: z.object({ text: z.string().max(50_000) }),
  contact: z.object({
    phone: z.string().trim().max(40),
    email: z.string().trim().max(120),
    address: z.string().trim().max(300),
    telegram: z.string().trim().max(120),
  }),
  monetization: z.object({
    paidServicesEnabled: z.enum(["yes", "no"]).transform((v) => v === "yes"),
    monthlyPrice: z.coerce.number().min(0).max(999_999_999),
    freeListingLimit: z.coerce.number().int().min(0).max(1000),
    perListingPrice: z.coerce.number().min(0).max(999_999_999),
  }),
};

/** Sozlamani bazadan oladi. Yo'q bo'lsa standart qiymat qaytadi. */
export async function getSetting<K extends SettingKey>(key: K): Promise<ReturnType<() => typeof DEFAULTS[K]>> {
  const row = await prisma.platformSetting.findUnique({ where: { key } });
  return ((row?.value as typeof DEFAULTS[K] | undefined) ?? DEFAULTS[key]) as ReturnType<() => typeof DEFAULTS[K]>;
}
