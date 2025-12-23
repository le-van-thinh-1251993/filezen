import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Updating all users to super_admin...');
  
  // Get all users
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true },
  });
  
  if (users.length === 0) {
    console.log('❌ No users found in database');
    return;
  }
  
  console.log(`Found ${users.length} user(s):`);
  users.forEach(u => {
    console.log(`  - ${u.email} (current role: ${u.role})`);
  });
  
  // Update all users to super_admin
  const result = await prisma.user.updateMany({
    data: { role: 'super_admin' },
  });
  
  console.log(`\n✅ Updated ${result.count} user(s) to super_admin`);
  
  // Verify
  const updated = await prisma.user.findMany({
    select: { email: true, role: true },
  });
  
  console.log('\n📋 Updated users:');
  updated.forEach(u => {
    console.log(`  - ${u.email}: ${u.role}`);
  });
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });

