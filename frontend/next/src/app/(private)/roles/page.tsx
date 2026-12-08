'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/app/(private)/roles/component';
import { roleSchema, type Model } from '@/lib/payload';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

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

export async function updateRole(params: {
  data: Model['roleSchema'];
  id: string;
}) {
  const result = roleSchema.parse(params.data);
  await prisma.role.update({ where: { id: params.id }, data: result });

  revalidatePath('/');
  return 'Updated successfully.';
}

export async function deleteRoles(ids: string[]) {
  await prisma.role.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteRole(id: string) {
  await prisma.role.delete({ where: { id } });
  revalidatePath('/');
}
