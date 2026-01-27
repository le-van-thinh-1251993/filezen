import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "./src/lib/auth";

// Load .env.local
config({ path: ".env.local" });

const prisma = new PrismaClient();

async function testLoginDebug() {
  try {
    console.log("🔍 Kiểm tra kết nối database...");
    await prisma.$connect();
    console.log("✅ Database connected");

    console.log("\n🔍 Kiểm tra users trong database...");
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        passwordHash: true,
      },
    });
    
    console.log(`📊 Tìm thấy ${users.length} users:`);
    users.forEach((user) => {
      console.log(`  - ${user.email} (${user.role}) - Has password: ${!!user.passwordHash}`);
    });

    if (users.length === 0) {
      console.log("\n⚠️ KHÔNG CÓ USER NÀO! Tạo user test...");
      const testEmail = "admin@test.com";
      const testPassword = "admin123";
      const passwordHash = await hashPassword(testPassword);
      
      const newUser = await prisma.user.create({
        data: {
          email: testEmail,
          passwordHash,
          role: "SUPER_ADMIN",
          locale: "vi",
        },
      });
      
      console.log(`✅ Đã tạo user test: ${testEmail} / ${testPassword}`);
      console.log(`   User ID: ${newUser.id}`);
    }

    console.log("\n🔍 Kiểm tra sessions...");
    const sessions = await prisma.session.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });
    console.log(`📊 Sessions gần nhất: ${sessions.length}`);

    console.log("\n✅ Tất cả kiểm tra hoàn tất!");
  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
    if (error.code) {
      console.error("   Error code:", error.code);
    }
    console.error("   Stack:", error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testLoginDebug();
