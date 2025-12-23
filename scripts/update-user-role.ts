import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.TEST_EMAIL || 'test@example.com';
  const role = process.env.TEST_ROLE || 'super_admin';
  
  console.log('Updating user role...');
  console.log('Email:', email);
  console.log('New role:', role);
  
  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    console.log('❌ User not found:', email);
    return;
  }
  
  console.log('Current role:', existing.role);
  
  // Update role
  const user = await prisma.user.update({
    where: { id: existing.id },
    data: { role },
  });
  
  console.log('✅ Role updated successfully!');
  console.log('User ID:', user.id);
  console.log('Email:', user.email);
  console.log('Old role:', existing.role);
  console.log('New role:', user.role);
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });

