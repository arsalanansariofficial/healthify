'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/private/permissions/component';
import { type Payload, payload } from '@/lib/payload';
import { type User, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updatePermission(params: {
  data: Payload['name'];
  id: string;
}) {
  const result = payload.name.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };

  try {
    await prisma.permission.update({
      where: { id: params.id },
      data: result.data
    });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Permissions updated successfully.';
}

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

export async function deletePermissions(ids: string[]) {
  try {
    await prisma.permission.deleteMany({ where: { id: { in: ids } } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}

export async function deletePermission(id: string) {
  try {
    await prisma.permission.delete({ where: { id } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}
