import { notFound } from 'next/navigation';

import Component from '@/private/appointments/[slug]/component';
import { type User, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const session = await auth();
  if (!slug) notFound();

  const appointment = await prisma.appointment.findUnique({
    include: { timeSlot: true, patient: true, reports: true, doctor: true },
    where: { id: slug }
  });

  if (!appointment) notFound();
  return <Component user={session?.user as User} appointment={appointment} />;
}
