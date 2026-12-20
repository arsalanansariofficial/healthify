'use server';

import Component from '@/private/account/component';
import { session } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page() {
  const { id } = await session();

  const user = await prisma.user.findUniqueOrThrow({
    include: {
      roles: { include: { permissions: true } },
      specialities: true,
      timings: true
    },
    omit: { password: true },
    where: { id }
  });

  const specialities = await prisma.speciality.findMany();

  return (
    <Component
      user={{
        ...user,
        specialitiesWithLabel: specialities.map(speciality => ({
          label: speciality.name,
          value: speciality.id
        })),
        specialities: specialities.map(speciality => speciality.id)
      }}
    />
  );
}
