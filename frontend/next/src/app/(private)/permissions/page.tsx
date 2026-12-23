import { notFound } from 'next/navigation';

import Component from '@/private/permissions/component';
import { type User, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page() {
  const session = await auth();
  if (!session || !session.user) notFound();
  const permissions = await prisma.permission.findMany();

  return (
    <Component
      key={permissions.map(c => c.updatedAt).toString()}
      user={session.user as User}
      permissions={permissions}
    />
  );
}
