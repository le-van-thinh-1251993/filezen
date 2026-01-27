import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";

config({ path: ".env.local" });
const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    console.log(`\n📊 Tìm thấy ${users.length} users trong database:\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Name: ${user.name || "N/A"}`);
      console.log(`   Has Password: ${user.passwordHash ? "✅ Yes" : "❌ No"}`);
      console.log(`   Password Hash: ${user.passwordHash?.substring(0, 30)}...`);
      console.log(`   Created: ${user.createdAt.toLocaleString()}`);
      console.log("");
    });

    if (users.length === 0) {
      console.log("⚠️  Không có user nào trong database!");
    }

  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
