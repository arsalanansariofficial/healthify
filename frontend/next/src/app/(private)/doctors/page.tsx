'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { type User } from 'next-auth';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/private/doctors/component';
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
  data: Payload['name'];
  id: string;
}) {
  const result = payload.name.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };

  try {
    await prisma.speciality.update({
      where: { id: params.id },
      data: params.data
    });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Updated successfully.';
}
