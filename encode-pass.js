// encode-pass.js - Hash password với Argon2
// Usage: 
//   Hash: node encode-pass.js hash <password>
//   Verify: node encode-pass.js verify <hash> <password>

// eslint-disable-next-line @typescript-eslint/no-require-imports
const argon2 = require("argon2");

async function main() {
  const command = process.argv[2];
  
  if (command === "hash") {
    // Hash password
    const password = process.argv[3];
    if (!password) {
      console.log("📝 Usage: node encode-pass.js hash <password>");
      console.log("📝 Example: node encode-pass.js hash myPassword123\n");
      process.exit(1);
    }
    
    try {
      console.log("🔐 Hashing password...");
      const hash = await argon2.hash(password);
      console.log("\n✅ Password hash:");
      console.log(hash);
      console.log("\n📋 Copy hash này vào database (password_hash column)");
      
      // Verify để đảm bảo hash đúng
      const isValid = await argon2.verify(hash, password);
      console.log("\n✅ Verify:", isValid ? "PASSED ✓" : "FAILED ✗");
    } catch (error) {
      console.error("❌ Error:", error.message);
      process.exit(1);
    }
  } else if (command === "verify") {
    // Verify hash với password
    const hash = process.argv[3];
    const password = process.argv[4];
    
    if (!hash || !password) {
      console.log("📝 Usage: node encode-pass.js verify <hash> <password>");
      console.log("📝 Example: node encode-pass.js verify '$argon2id$v=19$...' myPassword123\n");
      process.exit(1);
    }
    
    try {
      console.log("🔍 Verifying password against hash...");
      const isValid = await argon2.verify(hash, password);
      
      if (isValid) {
        console.log("\n✅ Password MATCHES the hash!");
        console.log("✅ Password:", password);
      } else {
        console.log("\n❌ Password does NOT match the hash!");
        console.log("❌ The provided password is incorrect.");
      }
    } catch (error) {
      console.error("❌ Error:", error.message);
      process.exit(1);
    }
  } else {
    console.log("📝 Usage:");
    console.log("  Hash password:    node encode-pass.js hash <password>");
    console.log("  Verify password:  node encode-pass.js verify <hash> <password>");
    console.log("\n📝 Examples:");
    console.log("  node encode-pass.js hash myPassword123");
    console.log("  node encode-pass.js verify '$argon2id$v=19$...' myPassword123");
  }
}

main();


