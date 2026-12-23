'use server';

import { revalidatePath } from 'next/cache';

import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addSpeciality(data: Payload['name']) {
  const result = payload.name.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { name } = result.data;

  try {
    await prisma.speciality.create({ data: { name } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Added successfully.';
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
