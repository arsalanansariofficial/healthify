'use server';

import { notFound } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/doctors/appointments/[slug]/component';
import { appointmentSchema, Model } from '@/lib/schemas';
import { catchErrors, threshold } from '@/lib/utils';
import prisma from '@/prisma/prisma';
import { env } from '@/lib/config';
import { auth } from '@/auth';

export async function getAppointment(
  doctorId: string,
  data: Model['appointmentSchema']
) {
  const result = appointmentSchema.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    const session = await auth();

    if (!session?.user?.id)
      return { message: 'User not found.', success: false };

    const time = await prisma.timeSlot.findUnique({
      where: { id: result.data.time },
      select: { time: true }
    });

    if (
      !time ||
      !threshold(result.data.date, time.time, env.SESSION_EXPIRES_AT * 1000)
    )
      return { message: 'Invalid time slot requested.', success: false };

    if (
      await prisma.appointment.findFirst({
        where: {
          timeSlotId: result.data.time,
          patientId: session.user.id,
          date: result.data.date,
          doctorId
        }
      })
    )
      return { message: 'Appointment already exists.', success: false };

    await prisma.appointment.create({
      data: {
        timeSlotId: result.data.time,
        patientId: session.user.id,
        email: result.data.email,
        notes: result.data.notes,
        phone: result.data.phone,
        city: result.data.city,
        date: result.data.date,
        name: result.data.name,
        doctorId
      }
    });

    return { message: 'Appointment created successfully.', success: true };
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

  if (!slug) notFound();

  const doctor = await prisma.user.findUnique({
    include: { timings: true },
    where: { id: slug }
  });

  if (!doctor) notFound();

  return <Component user={session?.user as User} doctor={doctor} />;
}
