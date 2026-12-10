'use server';

import { AppointmentStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { formatTime, threshold, ApiError, hasRole, getDate } from '@/lib/utils';
import Component from '@/private/appointments/component';
import { type User, auth } from '@/lib/auth';
import { sendEmail } from '@/lib/actions';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

type Template = {
  patientName: string;
  doctorName: string;
  duration: string;
  date: string;
  time: string;
};

export async function updateAppointmentStatus(params: {
  status: AppointmentStatus;
  id: string;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new ApiError({ message: 'User not found.' });

  const appointment = await prisma.appointment.findUnique({
    select: { timeSlot: { select: { time: true } }, date: true },
    where: { id: params.id }
  });

  if (!appointment) throw new ApiError({ message: 'Appointment not found.' });

  const isInFuture = threshold({
    diff: env.SESSION_EXPIRES_AT * 1000,
    time: appointment?.timeSlot.time,
    date: appointment?.date
  });

  if (!isInFuture)
    throw new ApiError({
      message: 'Can not updated appointment which has not done yet.'
    });

  const updated = await prisma.appointment.update({
    include: { timeSlot: true, patient: true, doctor: true },
    data: { status: params.status },
    where: { id: params.id }
  });

  if (!updated)
    throw new ApiError({ message: 'Failed to updated appointment.' });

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
        body: await confirmationTemplate(data),
        subject: 'Appointment Confirmed',
        to: updated.doctor.email
      }),
      sendEmail({
        body: await confirmationTemplate(data),
        subject: 'Appointment Confirmed',
        to: updated.patient.email
      })
    ]);

  if (params.status === AppointmentStatus.cancelled)
    await Promise.all([
      sendEmail({
        body: await cancellationTemplate(data),
        subject: 'Appointment Cancelled',
        to: updated.doctor.email
      }),
      sendEmail({
        body: await cancellationTemplate(data),
        subject: 'Appointment Cancelled',
        to: updated.patient.email
      })
    ]);

  revalidatePath('/');
  return `Appointment ${params.status}.`;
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

  if (hasRole({ roles: session.user.roles, name: 'admin' }))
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

export async function confirmationTemplate(data: Template) {
  return `<main>
    <p>🎉 Greetings,</p>
    <p>
      We are pleased to confirm your appointment scheduled for <strong>${getDate(data.date, false, true)}</strong> at <strong>${formatTime(data.time)}</strong>. The appointment is set for a duration of <strong>${data.duration}</strong> hour(s) with <strong>Dr. ${data.doctorName}</strong> and patient <strong>${data.patientName}</strong>. Please ensure you arrive at least 15 minutes prior to your scheduled time to allow for registration and preparation. We look forward to seeing you.
    </p>
    <p>Sincerely,</p>
    <p>
      <strong>Healthify</strong>
    </p>
  </main>`;
}

export async function cancellationTemplate(data: Template) {
  return `<main>
    <p>Dear <strong>${data.patientName}</strong>,</p>
    <p>
      This is to confirm that your appointment scheduled for <strong>${getDate(data.date, false, true)}</strong> at <strong>${formatTime(data.time)}</strong>. The appointment is set for a duration of <strong>${data.duration}</strong> hour(s) with <strong>Dr. ${data.doctorName}</strong> has been cancelled successfully.
    </p>
    <p>Sincerely,</p>
    <p>
      <strong>Healthify</strong>
    </p>
  </main>`;
}

export async function deleteAppointments(ids: string[]) {
  await prisma.appointment.deleteMany({ where: { id: { in: ids } } });
  revalidatePath('/');
}

export async function deleteAppointment(id: string) {
  await prisma.appointment.delete({ where: { id } });
  revalidatePath('/');
}
