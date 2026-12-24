'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/permissions/add/component';
import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addPermission(data: Payload['name']) {
  const result = payload.name.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { name } = result.data;

  try {
    await prisma.permission.create({ data: { name } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Permission added successfully.';
}

export default async function Page() {
  return <Component />;
}
