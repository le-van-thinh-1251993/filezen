import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Load .env.local
config({ path: ".env.local" });

const prisma = new PrismaClient();

async function createUser() {
  const email = "admin@test.com";
  const password = "123456";

  try {
    console.log("🔍 Kiểm tra user hiện tại...\n");
    
    // Kiểm tra user đã tồn tại chưa
    const existing = await prisma.user.findUnique({ where: { email } });
    
    if (existing) {
      console.log(`⚠️  User ${email} đã tồn tại!`);
      console.log(`🔄 Đang cập nhật password mới...\n`);
      
      const passwordHash = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { email },
        data: { passwordHash },
      });
      
      console.log(`✅ Đã cập nhật password thành công!`);
    } else {
      console.log(`➕ Tạo user mới: ${email}\n`);
      
      const passwordHash = await bcrypt.hash(password, 10);
      await prisma.user.create({
        data: {
          email,
          passwordHash,
          role: "SUPER_ADMIN",
          locale: "vi",
        },
      });
      
      console.log(`✅ Đã tạo user mới thành công!`);
    }
    
    console.log(`\n📋 Thông tin đăng nhập:`);
    console.log(`   Email:    ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`\n🌐 Login tại: http://localhost:3000/login`);
    
  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createUser();
