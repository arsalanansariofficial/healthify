'use server';

import { notFound } from 'next/navigation';
import { readFile } from 'fs/promises';
import path from 'path';

import Component from '@/app/(private)/about/component';
import { removeFile, saveFile } from '@/lib/actions';
import { bioSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';
import { env } from '@/lib/config';
import { auth } from '@/auth';

export async function updateBio(id: string, data: Model['bioSchema']) {
  try {
    const result = bioSchema.safeParse(data);

    if (!result.success) return { message: 'Invalid inputs.', success: false };

    const user = await prisma.user.findUnique({
      select: { bio: true, id: true },
      where: { id }
    });

    if (!user) return { message: 'Unauthorized.', success: false };

    const fileName = `${user.id}.md`;
    if (user.bio) await removeFile(user.bio);

    if (result.data.bio)
      await saveFile(
        new File([new Blob([result.data.bio], { type: 'text/md' })], fileName, {
          type: 'text/md'
        })
      );

    await prisma.user.update({ data: { bio: fileName }, where: { id } });

    return { message: 'Profile updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  const session = await auth();
  if (!session?.user) notFound();

  const user = await prisma.user.findUnique({
    select: { name: true, bio: true, id: true },
    where: { id: session?.user?.id }
  });

  if (!user) notFound();

  if (user.bio)
    user.bio = (await readFile(path.join(env.UPLOAD_DIR, user.bio))).toString(
      'utf-8'
    );

  return <Component user={user} />;
}
