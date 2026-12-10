'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/permissions/add/component';
import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addPermission(data: Payload['name']) {
  await prisma.permission.create({ data: payload.name.parse(data) });
  revalidatePath('/');
  return 'Permission added successfully.';
}

export default async function Page() {
  return <Component />;
}
