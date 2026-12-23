'use server';

import { revalidatePath } from 'next/cache';

import { type Payload, payload } from '@/lib/payload';
import { update, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function assignRoles(data: Payload['userRoles']) {
  const result = payload.userRoles.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { roles, id } = result.data;

  const session = await auth();

  const user = await prisma.user.update({
    include: { roles: { include: { permissions: true } } },
    data: { roles: { set: roles.map(r => ({ id: r })) } },
    where: { id }
  });

  if (session?.user?.id === id)
    await update({ user: { ...session.user, ...user } });

  return 'Roles assigned successfully.';
}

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

export async function addRole(params: Payload['name']) {
  const result = payload.name.safeParse(params);
  if (!result.success) return { message: 'Invalid inputs' };
  const { name } = result.data;

  try {
    await prisma.role.create({ data: { name } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Added successfully.';
}
export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}
export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath('/');
}
