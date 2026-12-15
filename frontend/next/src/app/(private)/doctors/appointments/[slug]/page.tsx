'use server';

import type { User } from '@prisma/client';

import { notFound } from 'next/navigation';

import Component from '@/private/doctors/appointments/[slug]/component';
import { type Payload, payload } from '@/lib/payload';
import { threshold } from '@/lib/utils';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function getAppointment(params: {
  data: Payload['appointment'];
  doctorId: string;
}) {
  const result = payload.appointment.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { data } = result;

  const session = await auth();

  if (!session?.user?.id) return { message: 'Unauthorized.' };

  const time = await prisma.timeSlot.findUnique({
    where: { id: data.time },
    select: { time: true }
  });

  if (
    !time ||
    !threshold({
      diff: env.SESSION_EXPIRES_AT * 1000,
      date: data.date,
      time: time.time
    })
  )
    return { message: 'Invalid time slot requested.' };

  if (
    await prisma.appointment.findFirst({
      where: {
        patientId: session.user.id,
        doctorId: params.doctorId,
        timeSlotId: data.time,
        date: data.date
      }
    })
  )
    return { message: 'Appointment already exist.' };

  await prisma.appointment.create({
    data: {
      patientId: session.user.id,
      doctorId: params.doctorId,
      timeSlotId: data.time,
      email: data.email,
      notes: data.notes,
      phone: data.phone,
      city: data.city,
      date: data.date,
      name: data.name
    }
  });

  return 'Appointment created successfully.';
}

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const session = await auth();

  if (!slug) notFound();

  const doctor = await prisma.user.findUnique({
    include: { timings: true },
    where: { id: slug }
  });

  if (!doctor) notFound();

  return <Component user={session?.user as User} doctor={doctor} />;
}
