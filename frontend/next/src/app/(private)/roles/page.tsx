import { notFound } from 'next/navigation';

import Component from '@/private/roles/component';
import { type User, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page() {
  const session = await auth();
  if (!session || !session.user) notFound();
  const roles = await prisma.role.findMany();

  return (
    <Component
      key={roles.map(c => c.updatedAt).toString()}
      user={session.user as User}
      roles={roles}
    />
  );
}
