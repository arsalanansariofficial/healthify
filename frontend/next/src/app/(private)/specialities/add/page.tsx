'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/private/specialities/add/component';
import { type Payload, payload } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addSpeciality(data: Payload['name']) {
  await prisma.speciality.create({
    data: { name: payload.name.parse(data).name }
  });

  revalidatePath('/');
  return 'Added successfully.';
}

export default async function Page() {
  return <Component />;
}
