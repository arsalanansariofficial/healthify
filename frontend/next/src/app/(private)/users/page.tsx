'use server';

import type { Prisma } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt-mini';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/private/users/component';
import { removeFile } from '@/lib/actions';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

import { getMonthlyUserData, getDashboardCards } from '../dashboard/page';

export async function updateUser(params: {
  data: Payload['user'];
  id: string;
}) {
  const { password, email, ...data } = payload.user.parse(params.data);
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
  await prisma.$transaction(async transaction => {
    const users = await transaction.user.findMany({
      where: { id: { in: ids } }
    });

    await Promise.all([
      transaction.user.deleteMany({ where: { id: { in: ids } } }),
      ...users
        .filter(user => !user.hasOAuth && user.image)
        .map(user => removeFile(user?.image as string)),
      ...users
        .filter(user => user.cover)
        .map(user => removeFile(user?.cover as string))
    ]);
  });

  revalidatePath('/');
}

export async function deleteUser(id: string) {
  await prisma.$transaction(async transaction => {
    const user = await transaction.user.delete({ where: { id } });
    if (user && user.cover) await removeFile(user.cover);
    if (user && !user.hasOAuth && user.image) await removeFile(user.image);
  });

  revalidatePath('/');
}
