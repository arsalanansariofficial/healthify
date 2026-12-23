import type { User } from '@prisma/client';

import { notFound } from 'next/navigation';

import Component from '@/private/doctors/appointments/[slug]/component';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const session = await auth();

  if (!slug) notFound();

  const doctor = await prisma.user.findUnique({
    include: { timings: true },
    where: { id: slug }
  });

  if (!doctor) notFound();

  return <Component user={session?.user as User} doctor={doctor} />;
}
