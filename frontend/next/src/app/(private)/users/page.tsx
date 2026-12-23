import type { Prisma } from '@prisma/client';

import { getMonthlyUserData, getDashboardCards } from '@/modules/dashboard';
import Component from '@/private/users/component';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page() {
  const [users, chartsData, cardsData, session] = await Promise.all([
    prisma.user.findMany(),
    getMonthlyUserData(),
    getDashboardCards(),
    auth()
  ]);

  return (
    <Component
      user={
        session?.user as Prisma.UserGetPayload<{
          include: { roles: { include: { permissions: true } } };
        }>
      }
      chartConfig={{ users: { color: 'var(--primary)', label: 'Users' } }}
      users={users.filter(user => user.email !== session?.user?.email)}
      key={users.map(u => u.updatedAt).toString()}
      chartData={chartsData}
      cardsData={cardsData}
    />
  );
}
