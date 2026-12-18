'use server';

import type { User } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import fs from 'fs-extra';
import z from 'zod';

import { payload } from '@/modules/user/payload';
import prisma from '@/lib/prisma';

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
