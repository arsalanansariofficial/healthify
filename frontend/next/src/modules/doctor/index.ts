'use server';

import { revalidatePath } from 'next/cache';

import { type DoctorPayload, doctorPayload } from '@/modules/doctor/payload';
import { userPayload } from '@/modules/user/payload';
import { withoutDuplicates } from '@/lib/utils';
import { session, update } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updateDoctor(params: DoctorPayload['update']) {
  await session();

  return userPayload.$update
    .parseAsync(params)
    .then(async user => {
      const data = await doctorPayload.update.parseAsync(params);

      const [, updated] = await prisma.$transaction([
        prisma.user.update({
          data: {
            roles: { set: { name: 'doctor' } },
            timings: { deleteMany: {} }
          },
          where: { id: data.id }
        }),
        prisma.user.update({
          data: {
            ...data,
            ...user,
            timings: {
              create: withoutDuplicates(
                data.timings.map(t => ({
                  duration: t.duration,
                  time: t.time,
                  day: t.day
                }))
              )
            },
            specialities: { set: data.specialities.map(s => ({ id: s })) }
          },
          include: { roles: { include: { permissions: true } } },
          where: { id: data.id }
        })
      ]);

      await update({ user: updated });
      revalidatePath('/');

      return 'Profile updated successfully.';
    })
    .catch(error => ({ message: error.message }));
}
