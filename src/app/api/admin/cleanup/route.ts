import { NextResponse } from 'next/server';
import { cleanupTempFiles } from '@/lib/server-utils';

export async function POST() {
  try {
    await cleanupTempFiles();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cleanup error', err);
    return NextResponse.json({ success: false, error: 'Cleanup failed.' }, { status: 500 });
  }
}
