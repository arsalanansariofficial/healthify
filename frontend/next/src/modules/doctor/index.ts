'use server';

import { revalidatePath } from 'next/cache';

import { type DoctorPayload, doctorPayload } from '@/modules/doctor/payload';
import { withoutDuplicates, catchErrors } from '@/lib/utils';
import { userPayload } from '@/modules/user/payload';
import { session, update } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function updateDoctor(params: DoctorPayload['update']) {
  await session();

  try {
    const $userPayload = await userPayload.$update.parseAsync(params);
    const $doctorPayload = await doctorPayload.update.parseAsync(params);

    const [, updated] = await prisma.$transaction([
      prisma.user.update({
        data: {
          roles: { set: { name: 'doctor' } },
          timings: { deleteMany: {} }
        },
        where: { id: $doctorPayload.id }
      }),
      prisma.user.update({
        data: {
          ...$doctorPayload,
          ...$userPayload,
          timings: {
            create: withoutDuplicates(
              $doctorPayload.timings.map(t => ({
                duration: t.duration,
                time: t.time,
                day: t.day
              }))
            )
          },
          specialities: {
            set: $doctorPayload.specialities.map(s => ({ id: s }))
          }
        },
        include: { roles: { include: { permissions: true } } },
        where: { id: $doctorPayload.id }
      })
    ]);

    await update({ user: updated }).then(() => revalidatePath('/'));
    return 'Profile updated successfully.';
  } catch (error) {
    return catchErrors(error);
  }
}
