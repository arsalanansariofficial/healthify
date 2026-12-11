'use server';

import type { Day } from '@prisma/client';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import bcrypt from 'bcrypt-mini';

import { loginWithCredentials, removeFile, saveFile } from '@/lib/actions';
import { type Payload, payload } from '@/lib/payload';
import Component from '@/private/account/component';
import { update, auth } from '@/lib/auth';
import { ApiError } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateDoctorProfile(params: {
  data: Payload['doctorProfile'];
  doctorId: string;
}) {
  const session = await auth();
  if (!session?.user) throw new ApiError({ message: 'Unauthorized.' });
  const result = payload.doctorProfile.parse(params.data);

  const user = await prisma.user.findUnique({ where: { id: params.doctorId } });
  if (!user) throw new ApiError({ message: 'User not found.' });

  const emailExists = await prisma.user.findUnique({
    where: { email: result.email }
  });

  if (result.email !== user.email && emailExists)
    throw new ApiError({
      message: 'Email already registered, please login to continue.'
    });

  const { cover, image } = result;
  let coverName: string | null = cover as null;
  let imageName: string | null = image as null;

  if (!image && user.image) {
    await removeFile(user.image);
    imageName = null;
  }

  if (!cover && user.cover) {
    await removeFile(user.cover);
    coverName = null;
  }

  if (image instanceof File && image?.size && user.image)
    await removeFile(user.image);

  if (cover instanceof File && cover?.size && user.cover)
    await removeFile(user.cover);

  if (image instanceof File && image?.size) {
    imageName = image.name;
    await saveFile(image);
  }

  if (cover instanceof File && cover?.size) {
    coverName = cover.name;
    await saveFile(cover);
  }

  const updated = await prisma.user.update({
    data: {
      ...result,
      timings: {
        deleteMany: {},
        // eslint-disable-next-line perfectionist/sort-objects
        create: withoutDuplicates(result.timings).map(t => ({
          duration: t.duration,
          time: t.time,
          day: t.day
        }))
      },
      password: result.password
        ? bcrypt.hashSync(result.password, 10)
        : undefined,
      specialities: { set: result.specialities.map(s => ({ id: s })) },
      roles: { set: { name: 'doctor' } },
      name: result.name,
      cover: coverName,
      image: imageName
    },
    include: { roles: { include: { permissions: true } } },
    where: { id: params.doctorId }
  });

  if (result.email !== user.email)
    return loginWithCredentials({ data: result });

  await update({ user: { ...session?.user, ...updated } });
  revalidatePath('/');

  return 'Profile updated successfully.';
}

export async function updateUserProfile(params: {
  data: Payload['userProfile'];
  userId: string;
}) {
  const session = await auth();
  if (!session?.user) throw new ApiError({ message: 'Unauthorized.' });
  const result = payload.userProfile.parse(params.data);

  const user = await prisma.user.findUnique({ where: { id: params.userId } });
  if (!user) throw new ApiError({ message: 'User not found.' });

  const emailExists = await prisma.user.findUnique({
    where: { email: user.email }
  });

  if (result.email !== user.email && emailExists)
    throw new ApiError({
      message: 'Email already registered, please login to continue.'
    });

  const { cover, image } = result;
  let coverName: string | null = cover as null;
  let imageName: string | null = image as null;

  if (!image && user.image) {
    await removeFile(user.image);
    imageName = null;
  }

  if (!cover && user.cover) {
    await removeFile(user.cover);
    coverName = null;
  }

  if (image instanceof File && image?.size && user.image)
    await removeFile(user.image);

  if (cover instanceof File && cover?.size && user.cover)
    await removeFile(user.cover);

  if (image instanceof File && image.size) {
    imageName = image.name;
    await saveFile(image);
  }

  if (cover instanceof File && cover.size) {
    coverName = cover.name;
    await saveFile(cover);
  }

  const updated = await prisma.user.update({
    data: {
      ...result,
      password: result.password
        ? bcrypt.hashSync(result.password, 10)
        : undefined,
      roles: { set: { name: 'user' } },
      cover: coverName,
      image: imageName
    },
    include: { roles: { include: { permissions: true } } },
    where: { id: params.userId }
  });

  if (result.email !== user.email)
    return loginWithCredentials({ data: result });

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
    if (timeSet.has(item.time)) return false;
    timeSet.add(item.time);
    return true;
  });
}
