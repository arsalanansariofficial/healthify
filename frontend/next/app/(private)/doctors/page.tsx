'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/doctors/component';
import { nameSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';
import { auth } from '@/auth';

export default async function Page(props: {
  searchParams: Promise<{ name: string }>;
}) {
  const { name = undefined } = await props.searchParams;
  const [session, specialities] = await Promise.all([
    auth(),
    prisma.speciality.findMany()
  ]);

  if (!session?.user) notFound();

  const doctors = await prisma.user.findMany({
    where: { roles: { some: { name: 'doctor' } }, name: { contains: name } },
    include: { specialities: true, timings: true }
  });

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      user={session?.user as User}
      specialities={specialities}
      doctors={doctors}
    />
  );
}

export async function updateSpeciality(
  id: string,
  { name }: Model['nameSchema']
) {
  const result = nameSchema.safeParse({ name });
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.speciality.update({ data: { name }, where: { id } });

    revalidatePath('/');
    return { message: 'Updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}
