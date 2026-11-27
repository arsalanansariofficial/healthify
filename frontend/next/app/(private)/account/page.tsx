'use server';

import { notFound } from 'next/navigation';
import bcrypt from 'bcrypt-mini';

import { doctorProfileSchema, userProfileSchema, Model } from '~/lib/schemas';
import { loginWithCredentials, removeFile, saveFile } from '~/lib/actions';
import { removeDuplicateTimes, catchErrors } from '~/lib/utils';
import Component from '~/app/(private)/account/component';
import { unstable_update as update, auth } from '~/auth';
import prisma from '~/prisma/prisma';

export async function updateDoctorProfile(
  doctorId: string,
  data: Model['doctorProfileSchema']
) {
  try {
    const session = await auth();

    if (!session?.user) return { message: 'Unauthorized.', success: false };

    const result = doctorProfileSchema.safeParse(data);

    if (!result.success) return { message: 'Invalid inputs.', success: false };

    const user = await prisma.user.findUnique({ where: { id: doctorId } });

    if (!user) return { message: 'User not found.', success: false };

    const emailExists = await prisma.user.findUnique({
      where: { email: result.data.email }
    });

    if (result.data.email !== user.email && emailExists)
      return {
        message: 'Email already registered, please login to continue.',
        success: false
      };

    const { cover, image } = result.data;
    let coverName = cover as string;
    let imageName = image as string;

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
        ...result.data,
        timings: {
          deleteMany: {},
          // eslint-disable-next-line perfectionist/sort-objects
          create: removeDuplicateTimes(result.data.timings).map(t => ({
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
        cover: coverName,
        image: imageName
      },
      include: { roles: { include: { permissions: true } } },
      where: { id: doctorId }
    });

    if (result.data.email !== user.email)
      return loginWithCredentials({
        password: result.data.password || String(),
        email: result.data.email
      });

    await update({
      user: {
        ...session?.user,
        ...updated,
        permissions: updated.roles.flatMap(r => r.permissions),
        roles: updated.roles
      }
    });

    return { message: 'Profile updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function updateUserProfile(
  userId: string,
  data: Model['userProfileSchema']
) {
  try {
    const session = await auth();

    if (!session?.user) return { message: 'Unauthorized.', success: false };

    const result = userProfileSchema.safeParse(data);

    if (!result.success) return { message: 'Invalid inputs.', success: false };

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) return { message: 'User not found.', success: false };

    const emailExists = await prisma.user.findUnique({
      where: { email: user.email }
    });

    if (result.data.email !== user.email && emailExists)
      return {
        message: 'Email already registered, please login to continue.',
        success: false
      };

    const { cover, image } = result.data;
    let coverName = cover as string;
    let imageName = image as string;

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
        ...result.data,
        password: result.data.password
          ? bcrypt.hashSync(result.data.password, 10)
          : undefined,
        roles: { set: { name: 'user' } },
        cover: coverName,
        image: imageName
      },
      include: { roles: { include: { permissions: true } } },
      where: { id: userId }
    });

    if (result.data.email !== user.email)
      return loginWithCredentials({
        password: result.data.password || String(),
        email: result.data.email
      });

    await update({
      user: {
        ...session?.user,
        ...updated,
        permissions: updated.roles.flatMap(r => r.permissions),
        roles: updated.roles
      }
    });

    return { message: 'Profile updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    include: { specialities: true, timings: true, roles: true },
    where: { id: session?.user?.id }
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
