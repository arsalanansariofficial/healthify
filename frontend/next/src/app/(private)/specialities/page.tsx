'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/specialities/component';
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
  try {
    await prisma.speciality.deleteMany({ where: { id: { in: ids } } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}

export async function deleteSpeciality(id: string) {
  try {
    await prisma.speciality.delete({ where: { id } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Deleted successfully.';
}
