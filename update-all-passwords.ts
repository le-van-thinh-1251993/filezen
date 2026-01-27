import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

config({ path: ".env.local" });
const prisma = new PrismaClient();

async function updateAllPasswords() {
  const newPassword = "Thinh@123";
  
  try {
    console.log("🔄 Đang cập nhật password cho tất cả users...\n");
    
    // Get all users
    const users = await prisma.user.findMany({
      select: { id: true, email: true },
    });

    const passwordHash = await bcrypt.hash(newPassword, 10);

    for (const user of users) {
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });
      console.log(`✅ ${user.email}`);
    }
    
    console.log(`\n✅ Đã cập nhật password cho ${users.length} users!`);
    console.log(`\n📋 Password mới: ${newPassword}`);
    console.log(`\n🔐 Danh sách users:`);
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email}`);
    });
    console.log(`\n🌐 Login tại: http://localhost:3000/login`);
    
  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

updateAllPasswords();
