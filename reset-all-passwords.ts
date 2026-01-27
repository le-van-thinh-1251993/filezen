import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

config({ path: ".env.local" });
const prisma = new PrismaClient();

async function resetAllPasswords() {
  try {
    console.log("🔄 Đang reset passwords cho tất cả users...\n");
    
    const updates = [
      { email: "thinh1251993@gmail.com", password: "admin123" },
      { email: "vladcrazykidchannel@gail.com", password: "user123" },
    ];

    for (const update of updates) {
      const user = await prisma.user.findUnique({ where: { email: update.email } });
      
      if (user) {
        const passwordHash = await bcrypt.hash(update.password, 10);
        await prisma.user.update({
          where: { email: update.email },
          data: { passwordHash },
        });
        console.log(`✅ ${update.email}`);
        console.log(`   Password: ${update.password}\n`);
      }
    }
    
    console.log("\n📋 Danh sách đăng nhập:\n");
    console.log("1. admin@test.com / 123456 (SUPER_ADMIN)");
    console.log("2. thinh1251993@gmail.com / admin123 (super_admin)");
    console.log("3. vladcrazykidchannel@gail.com / user123 (user)");
    console.log("\n🌐 Login tại: http://localhost:3000/login");
    
  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

resetAllPasswords();
