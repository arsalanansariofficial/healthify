'use server';

import { AppointmentStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { User } from 'next-auth';

import {
  ConfirmAppointment,
  CancelAppointment
} from '@/components/email/appointment/email';
import Component from '@/app/(private)/appointments/component';
import { catchErrors, threshold, hasRole } from '@/lib/utils';
import { sendEmail } from '@/lib/actions';
import prisma from '@/prisma/prisma';
import { env } from '@/lib/config';
import { auth } from '@/auth';

export async function updateAppointmentStatus(id: string, status: string) {
  try {
    const session = await auth();

    if (!session?.user?.id)
      return { message: 'User not found.', success: false };

    const appointment = await prisma.appointment.findUnique({
      select: { timeSlot: { select: { time: true } }, date: true },
      where: { id }
    });

    if (!appointment)
      return { message: 'Appointment not found.', success: false };

    const isInFuture = threshold(
      appointment?.date,
      appointment?.timeSlot.time,
      env.SESSION_EXPIRES_AT * 1000
    );

    if (!isInFuture)
      return {
        message: 'Can not updated appointment which has not done yet.',
        success: false
      };

    const updated = await prisma.appointment.update({
      include: { timeSlot: true, patient: true, doctor: true },
      data: { status: status as AppointmentStatus },
      where: { id }
    });

    const data = {
      data: {
        duration: updated.timeSlot.duration.toString(),
        patientName: updated.patient.name as string,
        doctorName: updated.doctor.name as string,
        date: updated.date.toString(),
        time: updated.timeSlot.time
      }
    };

    if (status === AppointmentStatus.confirmed)
      await Promise.all([
        sendEmail(
          updated.doctor.email as string,
          'Appointment Confirmed',
          ConfirmAppointment(data)
        ),
        sendEmail(
          updated.patient.email as string,
          'Appointment Confirmed',
          ConfirmAppointment(data)
        )
      ]);

    if (status === AppointmentStatus.cancelled)
      await Promise.all([
        sendEmail(
          updated.doctor.email as string,
          'Appointment Cancelled',
          CancelAppointment(data)
        ),
        sendEmail(
          updated.patient.email as string,
          'Appointment Cancelled',
          CancelAppointment(data)
        )
      ]);

    revalidatePath('/');
    return {
      message:
        status === AppointmentStatus.confirmed
          ? 'Appointment confirmed.'
          : 'Appointment cancelled.',
      success: true
    };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  let appointments = await prisma.appointment.findMany({
    where: {
      OR: [{ patientId: session.user.id }, { doctorId: session.user.id }]
    },
    include: { timeSlot: true, patient: true, doctor: true },
    orderBy: { date: 'desc' }
  });

  if (hasRole(session.user.roles, 'admin'))
    appointments = await prisma.appointment.findMany({
      include: { timeSlot: true, patient: true, doctor: true },
      orderBy: { date: 'desc' }
    });

  return (
    <Component
      appointments={appointments.map(apt => ({
        ...apt,
        doctor: apt.doctor.name as string,
        time: apt.timeSlot.time,
        patient: apt.name,
        date: apt.date
      }))}
      key={appointments.map(s => s.updatedAt).toString()}
      user={session?.user as User}
    />
  );
}

export async function deleteAppointments(ids: string[]) {
  await prisma.appointment.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteAppointment(id: string) {
  await prisma.appointment.delete({ where: { id } });
  revalidatePath('/');
}
