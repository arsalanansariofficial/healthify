'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { type User } from 'next-auth';

import Component from '@/app/(private)/doctors/component';
import { nameSchema, type Model } from '@/lib/payload';
import { ApiError } from '@/lib/utils';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page(props: {
  searchParams: Promise<{ name: string }>;
}) {
  const { name = undefined } = await props.searchParams;
  const [specialities, session] = await Promise.all([
    prisma.speciality.findMany(),
    auth()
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
      query={name}
    />
  );
}

export async function updateSpeciality(params: {
  data: Model['nameSchema'];
  id: string;
}) {
  const result = nameSchema.safeParse(params.data);
  if (!result.success) throw new ApiError({ message: 'Invalid inputs.' });

  await prisma.speciality.update({
    where: { id: params.id },
    data: params.data
  });

  revalidatePath('/');
  return 'Updated successfully.';
}
