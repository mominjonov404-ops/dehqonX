import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Birinchi administratorni yaratadi. Ma'lumotlar .env faylidan olinadi:
 * ADMIN_EMAIL va ADMIN_PASSWORD (kamida 12 belgi). Parol kodga yozilmaydi.
 */
const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error(".env faylida ADMIN_EMAIL va ADMIN_PASSWORD (kamida 12 belgi) bo'lishi kerak");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", status: "ACTIVE", passwordHash },
    create: {
      email,
      role: "ADMIN",
      passwordHash,
      profile: { create: { fullName: "Administrator" } },
    },
  });

  console.log(`Administrator tayyor: ${email}`);
}

main()
  .catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
