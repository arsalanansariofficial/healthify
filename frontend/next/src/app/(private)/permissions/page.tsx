'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/private/permissions/component';
import { type Payload, payload } from '@/lib/payload';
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
export async function updatePermission(params: {
  data: Payload['name'];
  id: string;
}) {
  await prisma.permission.update({
    data: payload.name.parse(params.data),
    where: { id: params.id }
  });

  revalidatePath('/');
  return 'Permissions updated successfully.';
}

export async function deletePermissions(ids: string[]) {
  await prisma.permission.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deletePermission(id: string) {
  await prisma.permission.delete({ where: { id } });
  revalidatePath('/');
}
