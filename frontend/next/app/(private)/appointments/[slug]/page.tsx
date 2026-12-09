import { redirect } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/appointments/[slug]/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  const { slug } = await params;

  if (!slug) redirect('/not-found');

  const appointment = await prisma.appointment.findUnique({
    include: { timeSlot: true, patient: true, reports: true, doctor: true },
    where: { id: slug }
  });

  if (!appointment) redirect('/not-found');

  return <Component user={session?.user as User} appointment={appointment} />;
}
