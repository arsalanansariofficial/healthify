import { redirect } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/appointments/component';
import { ROUTES, ROLES } from '@/lib/constants';
import { hasRole } from '@/lib/utils';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const session = await auth();
  if (!session?.user) redirect(ROUTES.LOGIN);

  let appointments = await prisma.appointment.findMany({
    where: {
      OR: [{ patientId: session.user.id }, { doctorId: session.user.id }]
    },
    include: { timeSlot: true, patient: true, doctor: true },
    orderBy: { date: 'desc' }
  });

  if (hasRole(session.user.roles, ROLES.ADMIN as string))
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
