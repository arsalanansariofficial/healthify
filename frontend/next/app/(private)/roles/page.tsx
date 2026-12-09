import { notFound } from 'next/navigation';

import Component from '@/app/(private)/roles/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const session = await auth();
  if (!session || !session.user) notFound();
  const roles = await prisma.role.findMany();

  return (
    <Component
      key={roles.map(c => c.updatedAt).toString()}
      user={session.user}
      roles={roles}
    />
  );
}
