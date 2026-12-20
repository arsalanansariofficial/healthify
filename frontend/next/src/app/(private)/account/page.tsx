'use server';

import type { Day } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcrypt-mini';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/private/account/component';
import { session, update, auth } from '@/lib/auth';
import { replace } from '@/lib/file';
import prisma from '@/lib/prisma';

export async function updateDoctorProfile(params: {
  data: Payload['doctorProfile'];
  doctorId: string;
}) {
  const session = await auth();
  if (!session?.user) return { message: 'Unauthorized.' };
  const result = payload.doctorProfile.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };

  const user = await prisma.user.findUnique({ where: { id: params.doctorId } });
  if (!user) return { message: 'User not found.' };

  const emailExists = await prisma.user.findUnique({
    where: { email: result.data.email }
  });

  if (result.data.email !== user.email && emailExists)
    return { message: 'Email already registered, please login to continue.' };

  const cover = await replace({
    replaceWith: result.data.cover,
    url: user.cover
  });
  const image = await replace({
    replaceWith: result.data.image,
    url: user.image
  });

  const updated = await prisma.user.update({
    data: {
      ...result.data,
      timings: {
        deleteMany: {},
        // eslint-disable-next-line perfectionist/sort-objects
        create: withoutDuplicates(result.data.timings).map(t => ({
          duration: t.duration,
          time: t.time,
          day: t.day
        }))
      },
      password: result.data.password
        ? bcrypt.hashSync(result.data.password, 10)
        : undefined,
      specialities: { set: result.data.specialities.map(s => ({ id: s })) },
      roles: { set: { name: 'doctor' } },
      name: result.data.name,
      cover,
      image
    },
    include: { roles: { include: { permissions: true } } },
    where: { id: params.doctorId }
  });

  if (result.data.email !== user.email)
    return loginWithCredentials({ data: result.data });

  await update({ user: { ...session?.user, ...updated } });
  revalidatePath('/');

  return 'Profile updated successfully.';
}

export default async function Page() {
  const $user = await session().catch(() => redirect('/login'));

  const user = await prisma.user.findUniqueOrThrow({
    include: {
      roles: { include: { permissions: true } },
      specialities: true,
      timings: true
    },
    where: { id: $user?.id },
    omit: { password: true }
  });

  const specialities = await prisma.speciality.findMany();

  return (
    <Component
      user={{
        ...user,
        specialitiesWithLabel: specialities.map(speciality => ({
          label: speciality.name,
          value: speciality.id
        })),
        specialities: specialities.map(speciality => speciality.id)
      }}
    />
  );
}

function withoutDuplicates(
  timings: { duration: number; time: string; id: string; day: Day }[]
) {
  const timeSet = new Set();

  return timings.filter(item => {
    const slot = { ...item, id: undefined };
    if (timeSet.has(JSON.stringify(slot))) return false;
    timeSet.add(JSON.stringify(slot));
    return true;
  });
}
