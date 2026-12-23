'use server';

import { notFound } from 'next/navigation';
import fs from 'fs-extra';

import Component from '@/private/about/component';
import { session } from '@/lib/auth';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export default async function Page() {
  const user = await prisma.user
    .findUniqueOrThrow({ where: { id: (await session()).id } })
    .then(async user => {
      if (!user.bio) return user;

      const fileName = user.bio.split('/').pop();
      if (!fileName) notFound();

      return {
        ...user,
        bio: await fs
          .readFile(`${env.UPLOAD_DIR}/${fileName}`, { encoding: 'utf-8' })
          .catch(() => null)
      };
    });

  return <Component user={user} />;
}
