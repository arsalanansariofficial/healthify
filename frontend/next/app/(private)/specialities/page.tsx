'use server';

import { revalidatePath } from 'next/cache';
import { User } from 'next-auth';

import Component from '@/app/(private)/specialities/component';
import prisma from '@/prisma/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const [session, specialities] = await Promise.all([
    auth(),
    prisma.speciality.findMany()
  ]);

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      user={session?.user as User}
      specialities={specialities}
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
