import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "./src/lib/auth";

// Load .env.local
config({ path: ".env.local" });

const prisma = new PrismaClient();

async function resetPassword() {
  const email = process.argv[2] || "thinh1251993@gmail.com";
  const newPassword = process.argv[3] || "admin123";

  try {
    console.log(`🔄 Đang reset password cho: ${email}`);
    
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log(`❌ Không tìm thấy user với email: ${email}`);
      process.exit(1);
    }

    const passwordHash = await hashPassword(newPassword);
    
    await prisma.user.update({
      where: { email },
      data: { passwordHash },
    });

    console.log(`✅ Đã reset password thành công!`);
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password mới: ${newPassword}`);
    console.log(`\n🧪 Test login tại: http://localhost:3000/test-login.html`);
  } catch (error: any) {
    console.error("❌ Lỗi:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
