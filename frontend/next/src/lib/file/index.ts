'use server';

import { writeFile, readFile, unlink, mkdir } from 'fs/promises';
import path from 'path';

import { isFile } from '@/lib/utils';
import { env } from '@/lib/config';

export async function replace(params: {
  replaceWith?: string | File | null;
  url?: string | null;
}) {
  if (isFile(params.replaceWith)) return await upload(params.replaceWith);
  if (params.replaceWith !== undefined) await remove(params.url);
  return params.replaceWith;
}

export async function remove(url?: string | null) {
  try {
    if (url) {
      await readFile(path.join(env.UPLOAD_DIR, url));
      await unlink(path.join(env.UPLOAD_DIR, url));
    }
    // eslint-disable-next-line no-empty
  } catch {}
}

export async function upload(file: File) {
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(
    path.join(env.UPLOAD_DIR, file.name),
    Buffer.from(await file.arrayBuffer())
  );
  return file.name;
}
