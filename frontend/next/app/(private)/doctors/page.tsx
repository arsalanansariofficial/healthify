import { notFound } from 'next/navigation';
import { User } from 'next-auth';

import Component from '@/app/(private)/doctors/component';
import { ROLES } from '@/lib/constants';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const [session, specialities] = await Promise.all([
    auth(),
    prisma.speciality.findMany()
  ]);

  if (!session?.user) notFound();

  const doctors = await prisma.user.findMany({
    where: { roles: { some: { name: ROLES.DOCTOR as string } } },
    include: { specialities: true, timings: true }
  });

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      user={session?.user as User}
      specialities={specialities}
      doctors={doctors}
    />
  );
}
