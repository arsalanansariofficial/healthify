'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import z from 'zod';

import Component from '~/app/(private)/permissions/component';
import { permissionSchema } from '~/lib/schemas';
import { catchErrors } from '~/lib/utils';
import prisma from '~/prisma/prisma';
import { auth } from '~/auth';

export async function updatePermission(
  id: string,
  data: z.infer<typeof permissionSchema>
) {
  const result = permissionSchema.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.permission.update({ data: { ...result.data }, where: { id } });
    revalidatePath('/');
    return { message: 'Permissions updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}
export default async function Page() {
  const session = await auth();
  if (!session || !session.user) notFound();
  const permissions = await prisma.permission.findMany();

  return (
    <Component
      key={permissions.map(c => c.updatedAt).toString()}
      permissions={permissions}
      user={session.user}
    />
  );
}

export async function deletePermissions(ids: string[]) {
  await prisma.permission.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deletePermission(id: string) {
  await prisma.permission.delete({ where: { id } });
  revalidatePath('/');
}
