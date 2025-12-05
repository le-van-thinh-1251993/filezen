import path from 'path';
import { promises as fs } from 'fs';
import { NextResponse } from 'next/server';

const TEMP_DIR = path.join(process.cwd(), 'temp');

export async function GET(req: Request, context: { params: any }) {
  try {
    const rawParams = context?.params;
    const resolved = typeof rawParams?.then === 'function' ? await rawParams : rawParams;
    const { file } = resolved as { file: string };
    const filePath = path.join(TEMP_DIR, file);
    const data = await fs.readFile(filePath);

    const ext = path.extname(file).toLowerCase();
    const contentType = ext === '.pdf' ? 'application/pdf' : ext === '.txt' ? 'text/plain' : 'application/octet-stream';

    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${file}"`,
      },
    });
  } catch (err) {
    console.error('Download error', err);
    return NextResponse.json({ success: false, error: 'File not found.' }, { status: 404 });
  }
}
