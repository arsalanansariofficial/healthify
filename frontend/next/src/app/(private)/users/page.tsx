'use server';

import type { Prisma } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt-mini';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/private/users/component';
import { remove } from '@/lib/file';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

import { getMonthlyUserData, getDashboardCards } from '../dashboard/page';

export async function updateUser(params: {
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

export default async function Page() {
  const [users, chartsData, cardsData, session] = await Promise.all([
    prisma.user.findMany(),
    getMonthlyUserData(),
    getDashboardCards(),
    auth()
  ]);

  return (
    <Component
      user={
        session?.user as Prisma.UserGetPayload<{
          include: { roles: { include: { permissions: true } } };
        }>
      }
      chartConfig={{ users: { color: 'var(--primary)', label: 'Users' } }}
      users={users.filter(user => user.email !== session?.user?.email)}
      key={users.map(u => u.updatedAt).toString()}
      chartData={chartsData}
      cardsData={cardsData}
    />
  );
}

export async function deleteUsers(ids: string[]) {
  try {
    await prisma.$transaction(async transaction => {
      const users = await transaction.user.findMany({
        where: { id: { in: ids } }
      });

      await Promise.all(users.flatMap(u => [remove(u.image), remove(u.cover)]));
      await transaction.user.deleteMany({ where: { id: { in: ids } } });
    });
  } catch {
    return { message: 'Failed to delete users.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}

export async function deleteUser(id: string) {
  try {
    await prisma.$transaction(async transaction => {
      const user = await transaction.user.delete({ where: { id } });
      await Promise.all([remove(user.image), remove(user.cover)]);
    });
  } catch {
    return { message: 'Failed to delete user.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}
