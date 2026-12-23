'use server';

import { revalidatePath } from 'next/cache';

import { type Payload, payload } from '@/lib/payload';
import { update, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function assignPermissions(data: Payload['rolePermissions']) {
  const result = payload.rolePermissions.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { permissions, name } = result.data;
  const session = await auth();

  await prisma.role.update({
    data: { permissions: { set: permissions.map(p => ({ id: p })) } },
    where: { name }
  });

  const user = await prisma.user.findUnique({
    include: { roles: { include: { permissions: true } } },
    where: { id: session?.user?.id }
  });

  await update({ user: { ...session?.user, ...user } });
  revalidatePath('/');

  return 'Permissions assigned successfully.';
}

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

export async function addPermission(data: Payload['name']) {
  const result = payload.name.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { name } = result.data;

  try {
    await prisma.permission.create({ data: { name } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Permission added successfully.';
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
