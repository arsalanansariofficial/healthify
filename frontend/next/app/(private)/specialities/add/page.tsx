'use server';

import { revalidatePath } from 'next/cache';
import z from 'zod';

import { nameSchema } from '~/lib/schemas';
import { catchErrors } from '~/lib/utils';
import prisma from '~/prisma/prisma';

import Component from './component';

export async function addSpeciality({ name }: z.infer<typeof nameSchema>) {
  const result = nameSchema.safeParse({ name });
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.speciality.create({
      data: { name: result.data.name as string }
    });

    revalidatePath('/');
    return { message: 'Added successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  return <Component />;
}
