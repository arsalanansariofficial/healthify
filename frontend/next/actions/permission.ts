'use server';

import { revalidatePath } from 'next/cache';
import z from 'zod';

import { rolePermissionsSchema, permissionSchema } from '@/lib/schemas';
import { unstable_update as update, auth } from '@/auth';
import { MESSAGES } from '@/constants/messages';
import { ROUTES } from '@/constants/routes';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function assignPermissions({
  permissions,
  name
}: z.infer<typeof rolePermissionsSchema>) {
  const result = rolePermissionsSchema.safeParse({ permissions, name });

  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    const session = await auth();

    await prisma.role.update({
      data: { permissions: { set: permissions.map(p => ({ id: p })) } },
      where: { name }
    });

    const $user = await prisma.user.findUnique({
      include: { roles: { include: { permissions: true } } },
      where: { id: session?.user?.id }
    });

    await update({
      user: {
        ...session?.user,
        permissions: $user?.roles.flatMap(r => r.permissions)
      }
    });
    revalidatePath(ROUTES.HOME);
    return { message: MESSAGES.PERMISSION.ASSIGNED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updatePermission(
  id: string,
  data: z.infer<typeof permissionSchema>
) {
  const result = permissionSchema.safeParse(data);
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.permission.update({ data: { ...result.data }, where: { id } });
    revalidatePath(ROUTES.HOME);
    return { message: MESSAGES.PERMISSION.UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function addPermission(data: z.infer<typeof permissionSchema>) {
  const result = permissionSchema.safeParse(data);
  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.permission.create({ data: { name: result.data.name } });

    return { ...data, message: MESSAGES.PERMISSION.ADDED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function deletePermissions(ids: string[]) {
  await prisma.permission.deleteMany({ where: { id: { in: ids } } });
  revalidatePath(ROUTES.HOME);
}

export async function deletePermission(id: string) {
  await prisma.permission.delete({ where: { id } });
  revalidatePath(ROUTES.HOME);
}
