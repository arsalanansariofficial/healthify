import { User } from 'next-auth';

import Component from '@/app/(private)/permissions/assign/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ role: string }>;
}) {
  const permissions = await prisma.permission.findMany();
  const { role } = await searchParams;
  const session = await auth();

  const roles = await prisma.role.findMany({ include: { permissions: true } });

  const assigned = await prisma.permission.findMany({
    where: { roles: { some: { name: role } } }
  });

  return (
    <Component
      permissions={permissions.map(p => ({ label: p.name, value: p.id }))}
      assigned={role ? assigned.map(r => r.id) : []}
      user={session?.user as User}
      roles={roles}
      role={role}
      key={role}
    />
  );
}
