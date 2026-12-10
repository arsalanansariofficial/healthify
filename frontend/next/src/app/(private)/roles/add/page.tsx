'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/roles/add/component';
import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addRole(params: Payload['name']) {
  await prisma.role.create({ data: payload.name.parse(params) });
  revalidatePath('/');
  return 'Added successfully.';
}

export default async function Page() {
  return <Component />;
}
