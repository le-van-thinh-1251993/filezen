import { config } from "dotenv";

// Load .env.local
config({ path: ".env.local" });

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

async function testLogin() {
  console.log("🧪 Testing Login API...\n");

  // Test với email đã tồn tại
  const testEmail = "thinh1251993@gmail.com";
  const testPassword = "admin123"; // Thay bằng password thực tế

  console.log(`📧 Testing with: ${testEmail}`);
  console.log(`🌐 API URL: ${baseUrl}/api/auth/login\n`);

  try {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    console.log(`📊 Status: ${response.status} ${response.statusText}`);
    
    // Lấy cookies
    const cookies = response.headers.get("set-cookie");
    if (cookies) {
      console.log(`🍪 Cookies: ${cookies.substring(0, 100)}...`);
    }

    const data = await response.json();
    console.log(`📦 Response:`, JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log("\n✅ Login thành công!");
    } else {
      console.log("\n❌ Login thất bại!");
      console.log("Nguyên nhân có thể:");
      console.log("1. Password không đúng");
      console.log("2. User không tồn tại");
      console.log("3. Database connection issue");
    }
  } catch (error: any) {
    console.error("\n❌ Error:", error.message);
    console.log("\nKiểm tra:");
    console.log("1. Server có đang chạy không? (npm run dev)");
    console.log("2. NEXT_PUBLIC_BASE_URL đúng chưa?");
  }
}

testLogin();
