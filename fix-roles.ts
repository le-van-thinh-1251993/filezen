import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";

config({ path: ".env.local" });
const prisma = new PrismaClient();

async function fixRoles() {
  try {
    console.log("🔄 Đang fix roles...\n");
    
    await prisma.user.update({
      where: { email: "admin@test.com" },
      data: { role: "SUPER_ADMIN" }
    });
    
    console.log("✅ Đã cập nhật admin@test.com -> SUPER_ADMIN\n");
    
    const users = await prisma.user.findMany({
      select: { email: true, role: true }
    });
    
    console.log("📋 Users sau khi update:");
    users.forEach(user => {
      console.log(`  - ${user.email} (${user.role})`);
    });

  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

fixRoles();
