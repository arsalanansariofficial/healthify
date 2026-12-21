'use server';


import { revalidatePath } from 'next/cache';

import { type UserPayload, userPayload } from '@/modules/user/payload';
import { session, update } from '@/lib/auth';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateUser(params: UserPayload['update']) {
  await session();

  try {
    const data = await userPayload.$update.parseAsync(params);
    const updated = await prisma.user.update({
      include: { roles: { include: { permissions: true } } },
      data: { ...data, roles: { set: { name: 'user' } } },
      where: { id: data.id }
    });

    await update({ user: updated }).then(() => revalidatePath('/'));
    return 'Profile updated successfully.';
  } catch (error) {
    return catchErrors(error);
  }
}

export async function deleteUsers(ids: string[]) {
  try {
    userPayload.$removeMany.parseAsync(ids);

    const action = prisma.user.deleteMany({ where: { id: { in: ids } } });
    action.then(() => revalidatePath('/'));

    return 'Deleted successfully.';
  } catch (error) {
    return catchErrors(error);
  }
}

export async function deleteUser(id: string) {
  try {
    userPayload.$remove.parseAsync(id);

    const action = prisma.user.delete({ where: { id } });
    action.then(() => revalidatePath('/'));

    return 'Deleted successfully.';
  } catch (error) {
    return catchErrors(error);
  }
}
