'use server';

import { revalidatePath } from 'next/cache';
import z from 'zod';

import { appointmentSummarySchema } from '@/lib/schemas';
import { removeFile, saveFile } from '@/actions/file';
import { MESSAGES } from '@/constants/messages';
import { ROUTES } from '@/constants/routes';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateAppointment(
  id: string,
  data: z.infer<typeof appointmentSummarySchema>
) {
  const result = appointmentSummarySchema.safeParse(data);

  if (!result.success)
    return { message: MESSAGES.SYSTEM.INVALID_INPUTS, success: false };

  try {
    await prisma.$transaction(async transaction => {
      const appointment = await transaction.appointment.findUnique({
        select: { reports: true },
        where: { id }
      });

      if (!appointment)
        return { message: MESSAGES.SYSTEM.BAD_REQUEST, success: false };

      if (result.data.reports.length)
        await Promise.all([
          ...appointment.reports.map(report => removeFile(report.url)),
          ...result.data.reports.map(report => saveFile(report as File))
        ]);

      return await transaction.appointment.update({
        data: {
          ...result.data,
          reports: {
            create: result.data.reports.map(report => ({
              url: (report as File).name
            }))
          }
        },
        where: { id }
      });
    });

    return { message: MESSAGES.APPOINTMENT.CREATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export async function deleteAppointments(ids: string[]) {
  await prisma.appointment.deleteMany({ where: { id: { in: ids } } });
  revalidatePath(ROUTES.HOME);
}

export async function deleteAppointment(id: string) {
  await prisma.appointment.delete({ where: { id } });
  revalidatePath(ROUTES.HOME);
}
