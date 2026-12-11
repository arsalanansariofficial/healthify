'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { User } from 'next-auth';

import Component from '~/app/(private)/appointments/[slug]/component';
import { appointmentSummarySchema, Model } from '~/lib/schemas';
import { FileMetadata } from '~/hooks/use-file-upload';
import { removeFile, saveFile } from '~/lib/actions';
import { catchErrors } from '~/lib/utils';
import prisma from '~/prisma/prisma';
import { auth } from '~/auth';

export async function updateAppointment(
  id: string,
  data: Model['appointmentSummarySchema']
) {
  const result = appointmentSummarySchema.safeParse(data);

  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.$transaction(async transaction => {
      const appointment = await transaction.appointment.findUnique({
        select: { reports: true },
        where: { id }
      });

      if (!appointment) return { message: 'Bad request.', success: false };

      if (result.data.reports.length) {
        const oldFiles: FileMetadata[] = [];
        const newFiles: File[] = [];

        result.data.reports.forEach(f => {
          if (f instanceof File) return newFiles.push(f);
          if (typeof f === 'string') return;
          oldFiles.push(f);
        });

        let changedFiles = oldFiles.map(f => f.name);

        changedFiles = appointment.reports
          .filter(r => !changedFiles.includes(r.url))
          .map(r => r.url);

        await Promise.all([
          ...changedFiles.map(report => removeFile(report)),
          ...result.data.reports
            .filter((f): f is File => f instanceof File)
            .map(report => saveFile(report))
        ]);
      }

      if (!result.data.reports.length && appointment.reports.length)
        await Promise.all(
          appointment.reports.map(report => removeFile(report.url))
        );

      return await transaction.appointment.update({
        data: {
          ...result.data,
          reports: {
            deleteMany: {},
            // eslint-disable-next-line perfectionist/sort-objects
            create: result.data.reports.map(report => ({
              url: (report as File).name
            }))
          }
        },
        where: { id }
      });
    });

    revalidatePath('/');

    return {
      message:
        'Appointment created. You will receive an email on confirmation.',
      success: true
    };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  const { slug } = await params;

  if (!slug) redirect('/not-found');

  const appointment = await prisma.appointment.findUnique({
    include: { timeSlot: true, patient: true, reports: true, doctor: true },
    where: { id: slug }
  });

  if (!appointment) redirect('/not-found');

  return <Component user={session?.user as User} appointment={appointment} />;
}
