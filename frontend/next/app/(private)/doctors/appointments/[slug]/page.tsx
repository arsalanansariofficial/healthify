import { notFound } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/doctors/appointments/[slug]/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();
  const { slug } = await params;

  if (!slug) notFound();

  const doctor = await prisma.user.findUnique({
    include: { timings: true },
    where: { id: slug }
  });

  if (!doctor) notFound();

  return <Component user={session?.user as User} doctor={doctor} />;
}
