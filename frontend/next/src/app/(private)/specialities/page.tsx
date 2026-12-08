'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/app/(private)/specialities/component';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page() {
  const [specialities, session] = await Promise.all([
    prisma.speciality.findMany(),
    auth()
  ]);

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      specialities={specialities}
      user={session!.user!}
    />
  );
}

export async function deleteSpecialities(ids: string[]) {
  await prisma.speciality.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteSpeciality(id: string) {
  await prisma.speciality.delete({ where: { id } });
  revalidatePath('/');
}
