'use server';

import type { Day } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import bcrypt from 'bcrypt-mini';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/private/account/component';
import { update, auth } from '@/lib/auth';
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

export async function updateUserProfile(params: {
  data: Payload['userProfile'];
  userId: string;
}) {
  const session = await auth();
  if (!session?.user) return { message: 'Unauthorized.' };
  const result = payload.userProfile.safeParse(params.data);
  if (!result.data) return { message: 'Invalid inputs.' };

  const user = await prisma.user.findUnique({ where: { id: params.userId } });
  if (!user) return { message: 'User not found.' };

  const emailExists = await prisma.user.findUnique({
    where: { email: user.email }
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
      password: result.data.password
        ? bcrypt.hashSync(result.data.password, 10)
        : undefined,
      roles: { set: { name: 'user' } },
      cover,
      image
    },
    include: { roles: { include: { permissions: true } } },
    where: { id: params.userId }
  });

  if (result.data.email !== user.email)
    return loginWithCredentials({ data: result.data });

  await update({ user: { ...session?.user, ...updated } });
  revalidatePath('/');

  return 'Profile updated successfully.';
}

export default async function Page() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    include: {
      roles: { include: { permissions: true } },
      specialities: true,
      timings: true
    },
    where: { id: session?.user?.id },
    omit: { password: true }
  });

  if (!user) notFound();

  return (
    <Component
      specialities={(await prisma.speciality.findMany()).map(s => ({
        label: s.name,
        value: s.id
      }))}
      user={user}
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
