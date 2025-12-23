import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting rate limits...');
  
  // Reset Redis rate limits
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    const client = createClient({ url: redisUrl });
    
    await client.connect();
    console.log('✅ Connected to Redis');
    
    // Delete all rate limit keys
    const keys = await client.keys('*:login*');
    if (keys.length > 0) {
      await client.del(keys);
      console.log(`✅ Deleted ${keys.length} login rate limit keys from Redis`);
    } else {
      console.log('ℹ️ No login rate limit keys found in Redis');
    }
    
    await client.quit();
  } catch (err: any) {
    console.log('⚠️ Redis not available or error:', err.message);
    console.log('ℹ️ Memory-based rate limits will reset on server restart');
  }
  
  // Note: Memory-based rate limits are per-instance and will reset on restart
  console.log('\n✅ Rate limit reset complete!');
  console.log('ℹ️ Memory-based limits will reset when server restarts');
  console.log('ℹ️ For immediate effect, restart the Vercel deployment');
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });

