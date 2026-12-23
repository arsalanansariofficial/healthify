'use server';

import { revalidatePath } from 'next/cache';

import { type Payload, payload } from '@/lib/payload';
import { threshold } from '@/lib/utils';
import { env } from '@/lib/config';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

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

export async function updateSpeciality(params: {
  data: Payload['name'];
  id: string;
}) {
  const result = payload.name.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };

  try {
    await prisma.speciality.update({
      where: { id: params.id },
      data: params.data
    });
  } catch {
    return { message: 'Bad request.' };
  }

  revalidatePath('/');
  return 'Updated successfully.';
}
