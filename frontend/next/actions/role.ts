'use server';

import { revalidatePath } from 'next/cache';
import z from 'zod';

import { userRolesSchema, roleSchema } from '@/lib/schemas';
import { unstable_update as update, auth } from '@/auth';
import { MESSAGES } from '@/constants/messages';
import { catchErrors } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import prisma from '@/lib/prisma';

export async function assignRoles(data: z.infer<typeof userRolesSchema>) {
  const result = userRolesSchema.safeParse(data);

  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    const session = await auth();

    const $user = await prisma.user.update({
      data: { roles: { set: result.data.roles.map(r => ({ id: r })) } },
      where: { id: session?.user?.id },
      include: { roles: true }
    });

    if (session?.user?.id === result.data.id)
      await update({ user: { ...session.user, ...$user } });

    return { message: MESSAGES.ROLE.ASSIGNED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updateRole(id: string, data: z.infer<typeof roleSchema>) {
  const result = roleSchema.safeParse(data);

  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.role.update({ data: { ...result.data }, where: { id } });
    revalidatePath(ROUTES.HOME);
    return { message: MESSAGES.ROLE.UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function addRole(data: z.infer<typeof roleSchema>) {
  const result = roleSchema.safeParse(data);
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.role.create({ data: { name: result.data.name } });

    return { ...data, message: MESSAGES.ROLE.ADDED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath(ROUTES.HOME);
}

export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath(ROUTES.HOME);
}
