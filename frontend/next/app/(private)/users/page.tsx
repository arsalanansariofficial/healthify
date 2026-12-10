'use server';

import { revalidatePath } from 'next/cache';
import { User } from 'next-auth';
import bcrypt from 'bcrypt-mini';

import {
  getMonthlyUserData,
  getDashboardCards,
  removeFile
} from '@/lib/actions';
import Component from '@/app/(private)/users/component';
import { userSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';
import { auth } from '@/auth';

export async function updateUser(id: string, data: Model['userSchema']) {
  const result = userSchema.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    const user = await prisma.$transaction(async transaction => {
      let existingUser = null;
      const { password, email } = result.data;
      const user = await transaction.user.findUnique({ where: { id } });

      if (email)
        existingUser = await transaction.user.findUnique({ where: { email } });

      if (email && email !== user?.email && existingUser)
        return { message: 'Invalid inputs.', success: false };

      return await prisma.user.update({
        data: {
          emailVerified:
            result.data.emailVerified === 'yes' ? new Date() : null,
          password: password ? bcrypt.hashSync(password, 10) : undefined,
          email: result.data.email,
          name: result.data.name
        },
        where: { id }
      });
    });

    if (!user)
      return {
        message: 'Email already registered, please login to continue.',
        success: false
      };

    revalidatePath('/');
    return { message: 'Profile updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function verifyEmail(email: string) {
  try {
    const user = await prisma.$transaction(async transaction => {
      const user = await transaction.user.findUnique({ where: { email } });
      if (!user) return { message: 'Invalid inputs.', success: false };

      await transaction.user.update({
        data: { emailVerified: user.emailVerified ? null : new Date() },
        where: { email }
      });

      const token = await transaction.token.findUnique({
        where: { userId: user.id as string }
      });

      if (token) await transaction.token.delete({ where: { id: token.id } });
      return user;
    });

    if (!user) return { message: 'User not found.', success: false };
    revalidatePath('/');
  } catch (error) {
    return catchErrors(error as Error);
  }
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

export default async function Page() {
  const [session, users, cardsData, chartsData] = await Promise.all([
    auth(),
    prisma.user.findMany(),
    getDashboardCards(),
    getMonthlyUserData()
  ]);

  return (
    <Component
      chartConfig={{ users: { color: 'var(--primary)', label: 'Users' } }}
      users={users.filter(user => user.email !== session?.user?.email)}
      key={users.map(u => u.updatedAt).toString()}
      user={session?.user as User}
      chartData={chartsData}
      cardsData={cardsData}
    />
  );
}

export async function deleteUser(id: string) {
  await prisma.$transaction(async transaction => {
    const user = await transaction.user.delete({ where: { id } });
    if (user && user.cover) await removeFile(user.cover);
    if (user && !user.hasOAuth && user.image) await removeFile(user.image);
  });

  revalidatePath('/');
}
