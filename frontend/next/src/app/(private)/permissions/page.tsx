'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/app/(private)/permissions/component';
import { permissionSchema, type Model } from '@/lib/payload';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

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
export async function updatePermission(params: {
  data: Model['permissionSchema'];
  id: string;
}) {
  await prisma.permission.update({
    data: permissionSchema.parse(params.data),
    where: { id: params.id }
  });

  revalidatePath('/');
  return 'Permissions updated successfully.';
}

export async function deletePermissions(ids: string[]) {
  await prisma.permission.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deletePermission(id: string) {
  await prisma.permission.delete({ where: { id } });
  revalidatePath('/');
}
