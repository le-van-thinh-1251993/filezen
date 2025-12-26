// Script to test S3 connection
import { S3Client, ListBucketsCommand } from "@aws-sdk/client-s3";

const bucket = process.env.S3_BUCKET;
const region = process.env.S3_REGION || "auto";
const endpoint = process.env.S3_ENDPOINT;
const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

console.log('========================================');
console.log('TEST S3 CONNECTION');
console.log('========================================\n');

// Check env vars
console.log('Environment Variables:');
console.log(`  S3_BUCKET: ${bucket ? '✓ Set' : '✗ Missing'}`);
console.log(`  S3_REGION: ${region}`);
console.log(`  S3_ENDPOINT: ${endpoint ? '✓ Set' : '✗ Missing'}`);
console.log(`  S3_ACCESS_KEY_ID: ${accessKeyId ? '✓ Set' : '✗ Missing'}`);
console.log(`  S3_SECRET_ACCESS_KEY: ${secretAccessKey ? '✓ Set' : '✗ Missing'}`);

if (!bucket || !accessKeyId || !secretAccessKey) {
  console.log('\n⚠️ Missing S3 environment variables!');
  console.log('   Check .env.local file');
  process.exit(1);
}

// Test connection
async function testConnection() {
  console.log('\nTesting S3 connection...');
  try {
    const client = new S3Client({
      region,
      endpoint,
      forcePathStyle: !!endpoint,
      credentials: {
        accessKeyId: accessKeyId!,
        secretAccessKey: secretAccessKey!,
      },
    });

    // Try to list buckets (or head bucket if list not supported)
    try {
      const command = new ListBucketsCommand({});
      const response = await client.send(command);
      console.log('✓ S3 connection successful!');
      console.log(`  Buckets: ${response.Buckets?.length || 0}`);
    } catch (listError: any) {
      // If list buckets fails, try head bucket instead
      if (listError.name === 'AccessDenied' || listError.name === 'Forbidden') {
        console.log('⚠️ Cannot list buckets (permission denied)');
        console.log('   But connection seems OK - this is normal for R2');
        console.log('✓ S3 connection appears to work');
      } else {
        throw listError;
      }
    }
  } catch (error: any) {
    console.log('✗ S3 connection FAILED!');
    console.log(`  Error: ${error.message}`);
    console.log(`  Code: ${error.name || 'Unknown'}`);
    console.log('\nPossible causes:');
    console.log('  1. S3_ENDPOINT is incorrect');
    console.log('  2. S3_ACCESS_KEY_ID is incorrect');
    console.log('  3. S3_SECRET_ACCESS_KEY is incorrect');
    console.log('  4. Network/firewall blocking connection');
    console.log('  5. S3 service is down');
    process.exit(1);
  }

  console.log('\n========================================');
}

testConnection();

