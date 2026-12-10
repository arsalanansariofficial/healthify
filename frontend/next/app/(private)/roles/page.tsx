'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/app/(private)/roles/component';
import { roleSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';
import { auth } from '@/auth';

export async function updateRole(id: string, data: Model['roleSchema']) {
  const result = roleSchema.safeParse(data);

  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.role.update({ data: { ...result.data }, where: { id } });
    revalidatePath('/');
    return { message: 'Updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}
export default async function Page() {
  const session = await auth();
  if (!session || !session.user) notFound();
  const roles = await prisma.role.findMany();

  return (
    <Component
      key={roles.map(c => c.updatedAt).toString()}
      user={session.user}
      roles={roles}
    />
  );
}

export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath('/');
}
