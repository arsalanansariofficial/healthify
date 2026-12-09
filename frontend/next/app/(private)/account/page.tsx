import { notFound } from 'next/navigation';

import Component from '@/app/(private)/account/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    include: { specialities: true, timings: true, roles: true },
    where: { id: session?.user?.id }
  });

  if (!user) notFound();

  return (
    <Component
      specialities={(await prisma.speciality.findMany()).map(s => ({
        label: s.name,
        value: s.id
      }))}
      user={user}
    />
  );
}
