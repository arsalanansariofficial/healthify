import Component from '@/private/account/component';
import { session } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function Page() {
  const { id } = await session();

  const user = await prisma.user
    .findUniqueOrThrow({
      include: {
        roles: { include: { permissions: true } },
        specialities: true,
        timings: true
      },
      omit: { password: true },
      where: { id }
    })
    .then(user => ({
      ...user,
      specialities: user.specialities.length
        ? user.specialities.map(s => s.id)
        : undefined,
      timings: user.timings.length ? user.timings : undefined
    }));

  const specialities = await prisma.speciality.findMany();

  return (
    <Component
      specLabels={specialities.map(s => ({ label: s.name, value: s.id }))}
      specialities={specialities.map(s => s.id)}
      user={user}
    />
  );
}
