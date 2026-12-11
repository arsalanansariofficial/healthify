'use server';

import { revalidatePath } from 'next/cache';

import Component from '@/(private)/specialities/add/component';
import { nameSchema, type Model } from '~/lib/schemas';
import prisma from '~/prisma/prisma';

export async function addSpeciality(data: Model['nameSchema']) {
  await prisma.speciality.create({
    data: { name: nameSchema.parse(data).name }
  });

  revalidatePath('/');
  return 'Added successfully.';
}

export default async function Page() {
  return <Component />;
}
