'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/private/roles/component';
import { type User, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updateRole(params: {
  data: Payload['name'];
  id: string;
}) {
  const result = payload.name.safeParse(params.data);
  if (!result.data) return { message: 'Invalid inputs.' };

  try {
    await prisma.role.update({ where: { id: params.id }, data: result.data });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Updated successfully.';
}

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

export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath('/');
}
