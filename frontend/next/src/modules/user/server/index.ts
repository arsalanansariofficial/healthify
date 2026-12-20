'use server';

import type { User } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import fs from 'fs-extra';
import z from 'zod';

import { type Payload } from '@/modules/user/client/payload';
import { payload } from '@/modules/user/server/payload';
import { session, signOut, update } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updateUser(params: Payload['update']) {
  return session()
    .then(async () => {
      const result = await payload.update.safeParseAsync(params);
      if (!result.success) return result.error.message.toString();
      const { data } = result;

      const updated = await prisma.user.update({
        include: { roles: { include: { permissions: true } } },
        data: { ...data, roles: { set: { name: 'user' } } },
        where: { id: data.id }
      });

      if (data.email && updated) {
        await signOut({ redirectTo: '/login' });
        return 'Profile updated successfully.';
      }

      await update({ user: updated });
      revalidatePath('/');

      return 'Profile updated successfully.';
    })
    .catch((error: Error) => ({ message: error.message }));
}

export async function deleteUsers(ids: string[]) {
  return payload.removeMany
    .safeParseAsync(ids)
    .then(async ({ error }) => {
      if (error) return z.flattenError(error).formErrors.toString();
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      revalidatePath('/ ');
      return 'Deleted successfully.';
    })
    .catch((error: Error) => error.message);
}

export async function deleteUser(id: string) {
  return payload.remove
    .safeParseAsync(id)
    .then(async ({ error }) => {
      if (error) return z.flattenError(error).formErrors.toString();
      await prisma.user.delete({ where: { id } });
      revalidatePath('/ ');
      return 'Deleted successfully.';
    })
    .catch((error: Error) => error.message);
}

export async function clean(user: User) {
  return Promise.all(
    [user.cover, user.image, user.bio].map(async f => {
      const id = f?.split('/').pop();
      if (id) return fs.remove(`public/${id}`);
    })
  );
}
