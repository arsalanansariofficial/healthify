import { notFound } from 'next/navigation';
import { readFile } from 'fs-extra';

import Component from '@/private/about/component';
import { session } from '@/lib/auth';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export default async function Page() {
  const user = await prisma.user
    .findUniqueOrThrow({ where: { id: (await session()).id } })
    .then(async user => {
      if (!user.bio) return user;
      const fileName = `${env.UPLOAD_DIR}/${user.bio.split('/').pop()}`;
      return { ...user, bio: await readFile(fileName, { encoding: 'utf-8' }) };
    })
    .catch(notFound);

  return <Component user={user} />;
}
