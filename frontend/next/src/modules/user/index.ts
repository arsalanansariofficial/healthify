'use server';

import { revalidatePath } from 'next/cache';

import { type UserPayload, userPayload } from '@/modules/user/payload';
import { type Payload, payload } from '@/lib/payload';
import { session, signIn, update } from '@/lib/auth';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateUser(params: UserPayload['update']) {
  await session();

  try {
    const data = await userPayload.$update.parseAsync(params);
    const updated = await prisma.user.update({
      include: { roles: { include: { permissions: true } } },
      where: { id: data.id },
      data
    });

    await update({ user: updated }).then(() => revalidatePath('/'));
    return 'Profile updated successfully.';
  } catch (error) {
    return catchErrors(error);
  }
}

export async function signup(data: Payload['signup']) {
  try {
    await prisma.user
      .create({ data: userPayload.$signup.parse(data) })
      .catch(() => {
        throw new Error('Email already exists, please login to continue.');
      });
    return await signIn('credentials', { redirectTo: '/dashboard', ...data });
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

export async function updateBio(data: UserPayload['update']) {
  try {
    const { bio, id } = await userPayload.$update.parseAsync(data);
    await prisma.user.update({ where: { id }, data: { bio } });
    return 'Profile updated successfully.';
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

export async function login(data: Payload['login']) {
  try {
    await payload.login.parseAsync(data);
    return await signIn('credentials', { redirectTo: '/dashboard', ...data });
  } catch (error) {
    return catchErrors(error);
  }
}
