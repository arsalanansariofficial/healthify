'use server';

import type { User } from '@prisma/client';

import { revalidatePath } from 'next/cache';

import { type UserPayload, userPayload } from '@/modules/user/payload';
import { session, update } from '@/lib/auth';
import { remove } from '@/modules/file';
import prisma from '@/lib/prisma';

export async function updateUser(params: UserPayload['update']) {
  await session();

  const data = await userPayload.$update.parseAsync(params);
  const updated = await prisma.user.update({
    include: { roles: { include: { permissions: true } } },
    data: { ...data, roles: { set: { name: 'user' } } },
    where: { id: data.id }
  });

  await update({ user: updated }).then(() => revalidatePath('/'));
  return 'Profile updated successfully.';
}

export async function deleteUsers(ids: string[]) {
  userPayload.$removeMany.parseAsync(ids);

  const action = prisma.user.deleteMany({ where: { id: { in: ids } } });
  action.then(() => revalidatePath('/'));

  return 'Deleted successfully.';
}

export async function deleteUser(id: string) {
  userPayload.$remove.parseAsync(id);

  const action = prisma.user.delete({ where: { id } });
  action.then(() => revalidatePath('/'));

  return 'Deleted successfully.';
}

export async function clean(user: User) {
  return Promise.all([user.cover, user.image, user.bio].map(remove));
}
