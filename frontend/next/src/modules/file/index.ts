'use server';

import fs from 'fs-extra';

import { env } from '@/lib/config';

export async function upload(params: {
  replaceWith?: string | File | null;
  url?: string | null;
}) {
  const { replaceWith, url } = params;
  if (replaceWith instanceof File) return await write(replaceWith);
  if (replaceWith === null) await remove(url);
  return replaceWith;
}

export async function write(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.outputFile(`${env.UPLOAD_DIR}/${file.name}`, buffer);
  return `${env.BASE_URL}/api/upload/${file.name}`;
}

export async function remove(url?: string | null) {
  const slug = url?.split('/').pop();
  if (slug) return await fs.remove(`${env.UPLOAD_DIR}/${slug}`);
}
