'use server';

import { notFound } from 'next/navigation';
import { readFile } from 'fs/promises';
import path from 'path';

import Component from '@/app/(private)/about/component';
import { type Model, bioSchema } from '@/lib/payload';
import { removeFile, saveFile } from '@/lib/actions';
import { ApiError } from '@/lib/utils';
import { env } from '@/lib/config';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updateBio(params: {
  data: Model['bioSchema'];
  id: string;
}) {
  const result = bioSchema.parse(params.data);

  const user = await prisma.user.findUnique({
    select: { bio: true, id: true },
    where: { id: params.id }
  });

  if (!user) throw new ApiError({ message: 'Unauthorized.' });
  if (user.bio) await removeFile(user.bio);
  const fileName = `${user.id}.md`;

  if (result.bio)
    await saveFile(
      new File([new Blob([result.bio], { type: 'text/md' })], fileName, {
        type: 'text/md'
      })
    );

  await prisma.user.update({
    where: { id: params.id },
    data: { bio: fileName }
  });

  return 'Profile updated successfully.';
}

export default async function Page() {
  const session = await auth();
  if (!session?.user) notFound();

  const user = await prisma.user.findUnique({
    where: { id: session?.user?.id }
  });

  if (!user) notFound();

  if (user.bio)
    user.bio = (await readFile(path.join(env.UPLOAD_DIR, user.bio))).toString(
      'utf-8'
    );

  return <Component user={user} />;
}
