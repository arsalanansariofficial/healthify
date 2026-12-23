import { Prisma } from '@prisma/client';

import {
  getMonthlyAppointmentData,
  getUserDashboardCards,
  getMonthlyUserData,
  getDashboardCards
} from '@/modules/dashboard';
import {
  CardDescription,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Card
} from '@/lib/components/ui/card';
import Footer from '@/lib/components/footer';
import { hasPermission } from '@/lib/utils';
import Chart from '@/lib/components/chart';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export default async function Page() {
  const user = (await auth())?.user as Prisma.UserGetPayload<{
    include: { roles: { include: { permissions: true } } };
  }>;

  const [users, userChartData, userCardsData, chartData, cardsData] =
    await Promise.all([
      prisma.user.findMany({ where: { email: { not: user.email } } }),
      getMonthlyAppointmentData({ userId: user.id }),
      getUserDashboardCards(user.id),
      getMonthlyUserData(),
      getDashboardCards()
    ]);

  return (
    <div
      className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'
      key={users.length}>
      {hasPermission({ name: 'view:stats-cards', roles: user.roles }) && (
        <section className='@container/main'>
          <div className='grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2'>
            {cardsData.map((card, index) => (
              <Card className='@container/card' key={index}>
                <CardHeader>
                  <CardDescription>{card.description}</CardDescription>
                  <CardTitle className='text-2xl font-semibold tabular-nums @[250px]/card:text-3xl'>
                    {card.title}
                  </CardTitle>
                </CardHeader>
                <CardFooter className='flex-col items-start gap-1.5 text-sm'>
                  <div className='line-clamp-1 max-w-11/12 gap-2 truncate font-medium'>
                    {card.subtitle}
                  </div>
                  <div className='text-muted-foreground'>{card.summary}</div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
      {hasPermission({ name: 'view:stats', roles: user.roles }) && (
        <Card>
          <CardHeader>
            <CardDescription>Total Visitors</CardDescription>
            <CardTitle className='text-2xl font-semibold tabular-nums @[250px]/card:text-3xl'>
              Total visitors this year
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Chart
              chartConfig={{
                users: { color: 'var(--primary)', label: 'Users' }
              }}
              className='max-h-80 w-full'
              data={chartData}
              dataKey='users'
            />
          </CardContent>
        </Card>
      )}
      {hasPermission({ name: 'view:stats-cards:user', roles: user.roles }) && (
        <section className='@container/main'>
          <div className='grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2'>
            {userCardsData.map((card, index) => (
              <Card className='@container/card' key={index}>
                <CardHeader>
                  <CardDescription>{card.description}</CardDescription>
                  <CardTitle className='text-2xl font-semibold tabular-nums @[250px]/card:text-3xl'>
                    {card.title}
                  </CardTitle>
                </CardHeader>
                <CardFooter className='flex-col items-start gap-1.5 text-sm'>
                  <div className='line-clamp-1 flex gap-2 font-medium'>
                    {card.subtitle}
                  </div>
                  <div className='text-muted-foreground'>{card.summary}</div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
      {hasPermission({ name: 'view:stats:user', roles: user.roles }) && (
        <Card>
          <CardHeader>
            <CardDescription>Consultation</CardDescription>
            <CardTitle className='text-2xl font-semibold tabular-nums @[250px]/card:text-3xl'>
              Total appointments this year
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Chart
              chartConfig={{
                appointments: { color: 'var(--primary)', label: 'Appointments' }
              }}
              className='max-h-80 w-full'
              dataKey='appointments'
              data={userChartData}
            />
          </CardContent>
        </Card>
      )}
      <Footer />
    </div>
  );
}
