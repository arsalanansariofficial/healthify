'use server';

import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt-mini';

import { type UserPayload, userPayload } from '@/modules/user/payload';
import { type Payload, payload } from '@/lib/payload';
import { session, signIn, update } from '@/lib/auth';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateUserByAdmin(params: {
  data: Payload['user'];
  id: string;
}) {
  const result = payload.user.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { password, email, ...data } = result.data;

  const user = await prisma.user.findUnique({ where: { id: params.id } });
  let $user = null;

  if (email) $user = await prisma.user.findUnique({ where: { email } });
  if (email && email !== user?.email && $user) return 'Invalid inputs.';

  const updated = await prisma.user.update({
    data: {
      emailVerified: data.emailVerified === 'yes' ? new Date() : null,
      password: password ? bcrypt.hashSync(password, 10) : undefined,
      name: data.name,
      email
    },
    where: { id: params.id }
  });

  if (!updated) return 'Email already registered, please login to continue.';
  revalidatePath('/');

  return 'Profile updated successfully.';
}

export async function verifyEmail(email: string) {
  const user = await prisma.$transaction(async transaction => {
    const user = await transaction.user.findUnique({ where: { email } });
    if (!user) return;

    await transaction.user.update({
      data: { emailVerified: user.emailVerified ? null : new Date() },
      where: { email }
    });

    const token = await transaction.token.findUnique({
      where: { userId: user.id }
    });

    if (token) await transaction.token.delete({ where: { id: token.id } });
    return user;
  });

  if (!user) return 'User not found.';
  revalidatePath('/');

  return 'Email verified sucessfully.';
}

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
