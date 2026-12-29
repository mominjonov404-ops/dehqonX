import { randomUUID } from "crypto";

const BUCKET = "dehqonx-service-images";
const MAX_BYTES = 3 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Xizmat rasmini Supabase Storage'ga yuklaydi va ochiq URL qaytaradi.
 * Faqat server tomonida ishlaydi: service role kaliti brauzerga chiqmaydi.
 */
export async function uploadServiceImage(file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Rasm faqat JPG, PNG yoki WEBP formatda bo'lishi kerak");
  if (file.size > MAX_BYTES) throw new Error("Rasm hajmi 3 MB dan oshmasin");

  const baseUrl = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!baseUrl || !key) throw new Error("Rasm saqlash sozlanmagan");

  const path = `services/${randomUUID()}.${ext}`;
  const res = await fetch(`${baseUrl}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": file.type,
      "x-upsert": "false",
    },
    body: Buffer.from(await file.arrayBuffer()),
  });

  if (!res.ok) throw new Error("Rasmni yuklab bo'lmadi, qayta urinib ko'ring");
  return `${baseUrl}/storage/v1/object/public/${BUCKET}/${path}`;
}
