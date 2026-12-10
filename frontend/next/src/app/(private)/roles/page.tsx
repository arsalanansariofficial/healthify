'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import { type Payload, payload } from '@/lib/payload';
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

export async function updateRole(params: {
  data: Payload['name'];
  id: string;
}) {
  await prisma.role.update({
    data: payload.name.parse(params.data),
    where: { id: params.id }
  });

  revalidatePath('/');
  return 'Updated successfully.';
}

export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath('/');
}
