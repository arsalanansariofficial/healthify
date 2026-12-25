'use server';

import { outputFile, writeFile, unlink } from 'fs-extra';

import { env } from '@/lib/config';

export async function write(params: {
  replaceWith?: string | null;
  url?: string | null;
}) {
  const { replaceWith, url } = params;

  if (replaceWith === undefined) return;
  if (url) await remove(url);

  if (replaceWith === null) return null;
  const fileName = `${crypto.randomUUID()}.md`;

  await writeFile(`${env.UPLOAD_DIR}/${fileName}`, replaceWith);
  return `${env.BASE_URL}/api/upload/${fileName}`;
}

export async function replace(params: {
  replaceWith?: string | File | null;
  url?: string | null;
}) {
  const { replaceWith, url } = params;

  if (replaceWith === undefined) return;
  if (url) await remove(url);

  if (replaceWith instanceof File) return upload(replaceWith);
  if (replaceWith === null) return null;

  return replaceWith;
}

export async function upload(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  await outputFile(`${env.UPLOAD_DIR}/${file.name}`, buffer);
  return `${env.BASE_URL}/api/upload/${file.name}`;
}

export async function remove(url?: string | null) {
  const slug = url?.split('/').pop();
  if (slug) return await unlink(`${env.UPLOAD_DIR}/${slug}`);
}
