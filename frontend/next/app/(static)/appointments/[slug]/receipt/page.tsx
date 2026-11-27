import Component from '@/(static)/appointments/[slug]/receipt/component';
import { ApiError } from '~/lib/utils';
import prisma from '~/prisma/prisma';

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

  if (!appointment)
    throw new ApiError({
      message: 'Requested appointment does not exists.',
      name: 'Not Found'
    });

  if (appointment.status !== 'confirmed')
    throw new ApiError({
      message: 'Appointment has not been confirmed.',
      name: 'Bad Request'
    });

  return <Component appointment={appointment} />;
}
