'use server';

import fs from 'fs-extra';

import { env } from '@/lib/config';

export async function upload(file: string | null, update: File | null) {
  const name = file?.split('/').pop();
  if (name) fs.remove(name);
  if (!update) return null;

  const buffer = Buffer.from(await update.arrayBuffer());
  await fs.outputFile(`${env.UPLOAD_DIR}/${update.name}`, buffer);
  return `${env.BASE_URL}/api/upload/${update.name}`;
}
