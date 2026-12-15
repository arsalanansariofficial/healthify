import Component from '@/static/appointments/[slug]/receipt/component';
import prisma from '@/lib/prisma';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const appointment = await prisma.appointment.findUnique({
    include: {
      doctor: { include: { specialities: true } },
      timeSlot: true,
      patient: true
    },
    where: { id: (await props.params).slug }
  });

  if (!appointment) throw new Error('Requested appointment does not exists.');

  if (appointment.status !== 'confirmed')
    throw new Error('Appointment has not been confirmed.');

  return <Component appointment={appointment} />;
}
