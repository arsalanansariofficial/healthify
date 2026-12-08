'use server';

import { revalidatePath } from 'next/cache';
import { type User } from 'next-auth';

import Component from '@/app/(private)/permissions/assign/component';
import { rolePermissionsSchema, type Model } from '@/lib/payload';
import { unstable_update as update, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page(props: {
  searchParams: Promise<{ role: string }>;
}) {
  const permissions = await prisma.permission.findMany();
  const { role } = await props.searchParams;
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

export async function assignPermissions(data: Model['rolePermissionsSchema']) {
  const { permissions, name } = rolePermissionsSchema.parse(data);
  const session = await auth();

  await prisma.role.update({
    data: { permissions: { set: permissions.map(p => ({ id: p })) } },
    where: { name }
  });

  const user = await prisma.user.findUnique({
    include: { roles: { include: { permissions: true } } },
    where: { id: session?.user?.id }
  });

  await update({
    user: {
      ...session?.user,
      permissions: user?.roles.flatMap(r => r.permissions)
    }
  });

  revalidatePath('/');
  return 'Permissions assigned successfully.';
}
