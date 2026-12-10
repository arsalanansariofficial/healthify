'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

import Component from '@/private/appointments/[slug]/component';
import { type FileMetadata } from '@/lib/hooks/use-file-upload';
import { type Payload, payload } from '@/lib/payload';
import { removeFile, saveFile } from '@/lib/actions';
import { type User, auth } from '@/lib/auth';
import { ApiError } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function updateAppointment(params: {
  data: Payload['appointmentSummary'];
  id: string;
}) {
  const result = payload.appointmentSummary.parse(params.data);

  await prisma.$transaction(async transaction => {
    const appointment = await transaction.appointment.findUnique({
      select: { reports: true },
      where: { id: params.id }
    });

    if (!appointment) throw new ApiError({ message: 'Bad request.' });

    if (result.reports.length) {
      const oldFiles: FileMetadata[] = [];
      const newFiles: File[] = [];

      result.reports.forEach(f => {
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
        ...result.reports
          .filter((f): f is File => f instanceof File)
          .map(report => saveFile(report))
      ]);
    }

    if (!result.reports.length && appointment.reports.length)
      await Promise.all(
        appointment.reports.map(report => removeFile(report.url))
      );

    return await transaction.appointment.update({
      data: {
        ...result,
        reports: {
          deleteMany: {},
          // eslint-disable-next-line perfectionist/sort-objects
          create: result.reports.map(report => ({ url: (report as File).name }))
        }
      },
      where: { id: params.id }
    });
  });

  revalidatePath('/');
  return 'Updated successfully.';
}

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const session = await auth();
  if (!slug) notFound();

  const appointment = await prisma.appointment.findUnique({
    include: { timeSlot: true, patient: true, reports: true, doctor: true },
    where: { id: slug }
  });

  if (!appointment) notFound();
  return <Component user={session?.user as User} appointment={appointment} />;
}
