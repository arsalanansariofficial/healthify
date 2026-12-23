'use server';

import { AppointmentStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

import type { FileMetadata } from '@/lib/hooks/use-file-upload';

import {
  cancellationTemplate,
  confirmationTemplate
} from '@/lib/components/email-templates';
import { removeFile, sendEmail, saveFile } from '@/lib/actions';
import { type Payload, payload } from '@/lib/payload';
import { threshold } from '@/lib/utils';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function updateAppointmentStatus(params: {
  status: AppointmentStatus;
  id: string;
}) {
  const session = await auth();
  if (!session?.user?.id) return { message: 'User not found.' };

  const appointment = await prisma.appointment.findUnique({
    select: { timeSlot: { select: { time: true } }, date: true },
    where: { id: params.id }
  });

  if (!appointment) return { message: 'Appointment not found.' };

  const isInFuture = threshold({
    diff: env.SESSION_EXPIRES_AT * 1000,
    time: appointment?.timeSlot.time,
    date: appointment?.date
  });

  if (!isInFuture)
    return { message: 'Can not updated appointment which has not done yet.' };

  const updated = await prisma.appointment.update({
    include: { timeSlot: true, patient: true, doctor: true },
    data: { status: params.status },
    where: { id: params.id }
  });

  if (!updated) return { message: 'Failed to updated appointment.' };

  const data = {
    duration: updated.timeSlot.duration.toString(),
    patientName: updated.patient.name!,
    doctorName: updated.doctor.name!,
    date: updated.date.toString(),
    time: updated.timeSlot.time
  };

  if (params.status === 'confirmed')
    await Promise.all([
      sendEmail({
        body: confirmationTemplate(data),
        subject: 'Appointment Confirmed',
        to: updated.doctor.email
      }),
      sendEmail({
        body: confirmationTemplate(data),
        subject: 'Appointment Confirmed',
        to: updated.patient.email
      })
    ]);

  if (params.status === AppointmentStatus.cancelled)
    await Promise.all([
      sendEmail({
        body: cancellationTemplate(data),
        subject: 'Appointment Cancelled',
        to: updated.doctor.email
      }),
      sendEmail({
        body: cancellationTemplate(data),
        subject: 'Appointment Cancelled',
        to: updated.patient.email
      })
    ]);

  revalidatePath('/');
  return `Appointment ${params.status}.`;
}

export async function updateAppointment(params: {
  data: Payload['appointmentSummary'];
  id: string;
}) {
  const result = payload.appointmentSummary.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };
  const { data } = result;

  try {
    await prisma.$transaction(async transaction => {
      const appointment = await transaction.appointment.findUnique({
        select: { reports: true },
        where: { id: params.id }
      });

      if (!appointment) throw new Error('Bad request.');

      if (data.reports.length) {
        const oldFiles: FileMetadata[] = [];
        const newFiles: File[] = [];

        data.reports.forEach(f => {
          if (f instanceof File) return newFiles.push(f);
          if (typeof f === 'string') return;
          return oldFiles.push(f);
        });

        let changedFiles = oldFiles.map(f => f.name);

        changedFiles = appointment.reports
          .filter(r => !changedFiles.includes(r.url))
          .map(r => r.url);

        await Promise.all([
          ...changedFiles.map(report => removeFile(report)),
          ...data.reports
            .filter((f): f is File => f instanceof File)
            .map(report => saveFile(report))
        ]);
      }

      if (!data.reports.length && appointment.reports.length)
        await Promise.all(
          appointment.reports.map(report => removeFile(report.url))
        );

      return await transaction.appointment.update({
        data: {
          ...result.data,
          reports: {
            deleteMany: {},
            // eslint-disable-next-line perfectionist/sort-objects
            create: data.reports.map(report => ({ url: (report as File).name }))
          }
        },
        where: { id: params.id }
      });
    });
  } catch (error) {
    return { message: (error as Error).message };
  }

  revalidatePath('/');
  return 'Updated successfully.';
}

export async function deleteAppointments(ids: string[]) {
  await prisma.appointment.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteAppointment(id: string) {
  await prisma.appointment.delete({ where: { id } });
  revalidatePath('/');
}
