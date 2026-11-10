import { User } from 'next-auth';

import { getMonthlyUserData, getDashboardCards } from '@/actions/dashboard';
import Component from '@/app/(private)/users/component';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page() {
  const [session, users, cardsData, chartsData] = await Promise.all([
    auth(),
    prisma.user.findMany(),
    getDashboardCards(),
    getMonthlyUserData()
  ]);

  return (
    <Component
      chartConfig={{ users: { color: 'var(--primary)', label: 'Users' } }}
      users={users.filter(user => user.email !== session?.user?.email)}
      key={users.map(u => u.updatedAt).toString()}
      user={session?.user as User}
      chartData={chartsData}
      cardsData={cardsData}
    />
  );
}
