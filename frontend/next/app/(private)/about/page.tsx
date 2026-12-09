import { notFound } from 'next/navigation';
import { readFile } from 'fs/promises';
import path from 'path';

import Component from '@/app/(private)/about/component';
import { DIRECTORIES } from '@/lib/constants';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const session = await auth();
  if (!session?.user) notFound();

  const user = await prisma.user.findUnique({
    select: { name: true, bio: true, id: true },
    where: { id: session?.user?.id }
  });

  if (!user) notFound();

  if (user.bio)
    user.bio = (
      await readFile(
        path.join(
          process.cwd(),
          DIRECTORIES.PUBLIC as string,
          user.bio as string
        )
      )
    ).toString('utf-8');

  return <Component user={user} />;
}
