import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.TEST_EMAIL || 'test@example.com';
  const password = process.env.TEST_PASSWORD || 'Test123!@#';
  
  console.log('Creating test user...');
  console.log('Email:', email);
  
  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('⚠️ User already exists:', email);
    console.log('User ID:', existing.id);
    return;
  }
  
  // Hash password
  console.log('Hashing password...');
  const passwordHash = await hashPassword(password);
  
  // Create user
  console.log('Creating user...');
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'user',
      locale: 'en',
    },
  });
  
  console.log('✅ User created successfully!');
  console.log('User ID:', user.id);
  console.log('Email:', user.email);
  console.log('Role:', user.role);
  console.log('\n📝 Login Credentials:');
  console.log('Email:', email);
  console.log('Password:', password);
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });

