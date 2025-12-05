import { NextRequest, NextResponse } from 'next/server';
import { resizeImage as resizeImageAction } from '@/lib/image-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    // Server Action thường có tham số đầu tiên là prevState.
    // Khi gọi từ API Route, ta truyền null (hoặc undefined) cho nó là được.
    // Không cần ép kiểu "as any".
    const result = await resizeImageAction(null, formData);
    
    return NextResponse.json(result);
  } catch (err) {
    console.error('Image resize error', err);
    return NextResponse.json(
      { success: false, error: 'Resize failed.' }, 
      { status: 500 }
    );
  }
}