'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/roles/add/component';
import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addRole(params: Payload['name']) {
  const result = payload.name.safeParse(params);
  if (!result.success) return { message: 'Invalid inputs' };
  const { name } = result.data;

  try {
    await prisma.role.create({ data: { name } });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Added successfully.';
}

export default async function Page() {
  return <Component />;
}
