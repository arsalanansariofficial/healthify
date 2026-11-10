import { User } from 'next-auth';

import Component from '@/app/(private)/specialities/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const [session, specialities] = await Promise.all([
    auth(),
    prisma.speciality.findMany()
  ]);

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      user={session?.user as User}
      specialities={specialities}
    />
  );
}
