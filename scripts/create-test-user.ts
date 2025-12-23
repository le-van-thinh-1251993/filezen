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
    console.log('Current role:', existing.role);
    
    // Update password but keep existing role
    console.log('Updating password (keeping existing role)...');
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash },
    });
    
    console.log('✅ Password updated successfully!');
    console.log('User ID:', user.id);
    console.log('Email:', user.email);
    console.log('Role:', user.role, '(preserved)');
    console.log('\n📝 Login Credentials:');
    console.log('Email:', email);
    console.log('Password:', password);
    return;
  }
  
  // Hash password
  console.log('Hashing password...');
  const passwordHash = await hashPassword(password);
  
  // Create user with role from env or default to 'user'
  const role = process.env.TEST_ROLE || 'user';
  console.log('Creating user with role:', role);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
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

