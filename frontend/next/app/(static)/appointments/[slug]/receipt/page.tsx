import { AppointmentStatus } from '@prisma/client';
import { notFound } from 'next/navigation';

import Component from '@/app/(static)/appointments/[slug]/receipt/component';
import prisma from '@/prisma/prisma';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;

  const appointment = await prisma.appointment.findUnique({
    include: {
      doctor: { include: { specialities: true } },
      timeSlot: true,
      patient: true
    },
    where: { id: slug }
  });

  if (!appointment || appointment.status !== AppointmentStatus.confirmed)
    notFound();

  return <Component appointment={appointment} />;
}
