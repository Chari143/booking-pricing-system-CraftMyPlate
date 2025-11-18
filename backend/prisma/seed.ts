import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const rooms = [
    { id: 101, name: "Cabin 1", baseHourlyRate: 300, capacity: 4 },
    { id: 102, name: "Cabin 2", baseHourlyRate: 350, capacity: 6 },
    { id: 103, name: "Board Room", baseHourlyRate: 500, capacity: 10 }
  ];
  for (const r of rooms) {
    await prisma.room.upsert({
      where: { id: r.id },
      update: r,
      create: r
    });
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});