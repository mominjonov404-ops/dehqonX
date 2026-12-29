import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fail, ok, zodMessage } from "@/lib/api";
import { SETTING_KEYS, SETTING_SCHEMAS, type SettingKey } from "@/lib/settings";

/** Faqat admin: huquqiy matnlar, aloqa ma'lumotlari va narx sozlamalarini saqlaydi. */
export async function POST(req: Request, { params }: { params: { key: string } }) {
  const auth = await requireUser(["ADMIN"]);
  if (!auth.user) return fail(auth.error, auth.status);

  if (!(SETTING_KEYS as readonly string[]).includes(params.key)) return fail("Noma'lum sozlama", 404);
  const key = params.key as SettingKey;

  const parsed = SETTING_SCHEMAS[key].safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(zodMessage(parsed.error));

  await prisma.platformSetting.upsert({
    where: { key },
    update: { value: parsed.data },
    create: { key, value: parsed.data },
  });

  return ok({ key });
}
