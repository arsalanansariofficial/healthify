import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import mime from 'mime';
import path from 'path';

import { env } from '@/lib/config';

export async function GET(
  _: Request,
  { params }: RouteContext<'/api/upload/[slug]'>
) {
  try {
    const { slug } = await params;
    const file = path.join(env.UPLOAD_DIR, slug);
    const buffer = await readFile(file);

    return new Response(new Uint8Array(buffer), {
      headers: new Headers({
        'Content-Type': mime.getType(file) || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${slug}"`
      }),
      status: 200
    });
  } catch {
    return NextResponse.json(
      { message: 'Something went wrong!', success: false },
      { status: 500 }
    );
  }
}
