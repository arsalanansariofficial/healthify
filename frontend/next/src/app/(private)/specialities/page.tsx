import Component from '@/private/specialities/component';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page() {
  const [specialities, session] = await Promise.all([
    prisma.speciality.findMany(),
    auth()
  ]);

  return (
    <Component
      key={specialities.map(s => s.updatedAt).toString()}
      specialities={specialities}
      user={session!.user!}
    />
  );
}
