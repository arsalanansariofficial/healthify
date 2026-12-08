'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { type User } from 'next-auth';

import Component from '@/app/(private)/appointments/[slug]/component';
import { appointmentSummarySchema, type Model } from '@/lib/payload';
import { type FileMetadata } from '@/lib/hooks/use-file-upload';
import { removeFile, saveFile } from '@/lib/actions';
import { ApiError } from '@/lib/utils';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function updateAppointment(params: {
  data: Model['appointmentSummarySchema'];
  id: string;
}) {
  const result = appointmentSummarySchema.parse(params.data);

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

  return 'Appointment created. You will receive an email on confirmation.';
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
