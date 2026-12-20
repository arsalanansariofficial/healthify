'use server';

import fs from 'fs-extra';

import { env } from '@/lib/config';

export async function upload(params: {
  replaceWith?: string | File | null;
  url?: string | null;
}) {
  const { replaceWith, url } = params;

  if (replaceWith instanceof File || replaceWith === null) {
    const name = url?.split('/').pop();
    if (name) fs.remove(`${env.UPLOAD_DIR}/${name}`);
  }

  if (replaceWith instanceof File) {
    const buffer = Buffer.from(await replaceWith.arrayBuffer());
    await fs.outputFile(`${env.UPLOAD_DIR}/${replaceWith.name}`, buffer);
    return `${env.BASE_URL}/api/upload/${replaceWith.name}`;
  }

  return replaceWith;
}
