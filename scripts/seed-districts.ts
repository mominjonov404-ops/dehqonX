import "dotenv/config";
import { PrismaClient } from "@prisma/client";

/**
 * Har bir viloyat uchun vaqtinchalik "Umumiy hudud" yozuvini yaratadi,
 * chunki xizmat e'lon qilish uchun hudud kerak. Haqiqiy tumanlar ro'yxati
 * berilgach, shu yerga qo'shiladi. Foydalanuvchi yoki buyurtma yaratilmaydi.
 */
const prisma = new PrismaClient();

async function main() {
  const regions = await prisma.region.findMany();
  for (const region of regions) {
    await prisma.district.upsert({
      where: { regionId_name: { regionId: region.id, name: "Umumiy hudud" } },
      update: {},
      create: { regionId: region.id, name: "Umumiy hudud" },
    });
  }
  console.log(`${regions.length} ta viloyat uchun hudud tayyor`);
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
