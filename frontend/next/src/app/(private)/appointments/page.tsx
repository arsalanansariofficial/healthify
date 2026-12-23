import { redirect } from 'next/navigation';

import Component from '@/private/appointments/component';
import { type User, auth } from '@/lib/auth';
import { hasRole } from '@/lib/utils';
import prisma from '@/lib/prisma';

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
