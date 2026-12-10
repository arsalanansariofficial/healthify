'use server';

import {
  isWithinInterval,
  startOfMonth,
  startOfWeek,
  startOfYear,
  endOfMonth,
  endOfWeek,
  subMonths,
  endOfYear,
  subWeeks,
  isFuture,
  setMonth,
  format,
  isPast
} from 'date-fns';
import { AppointmentStatus, Prisma } from '@prisma/client';
import { capitalize } from 'moderndash';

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

export async function getDashboardCards() {
  const now = new Date();

  const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const thisWeekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const prevWeekStart = subWeeks(thisWeekStart, 1);
  const prevWeekEnd = subWeeks(thisWeekEnd, 1);

  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);

  const prevMonthStart = subMonths(thisMonthStart, 1);
  const prevMonthEnd = subMonths(thisMonthEnd, 1);

  const [appointments, users] = await Promise.all([
    prisma.appointment.findMany({ select: { status: true, date: true } }),
    prisma.user.findMany({ include: { roles: true } })
  ]);

  const doctors = users.filter(u =>
    u.roles.map(r => r.name).includes('doctor')
  );

  const appointmentsThisWeek = appointments.filter(a =>
    isWithinInterval(a.date, { start: thisWeekStart, end: thisWeekEnd })
  );

  const appointmentsPrevWeek = appointments.filter(a =>
    isWithinInterval(a.date, { start: prevWeekStart, end: prevWeekEnd })
  );

  const doctorsPrevMonth = doctors.filter(d =>
    isWithinInterval(d.createdAt, { start: prevMonthStart, end: prevMonthEnd })
  );

  const doctorsThisMonth = doctors.filter(d =>
    isWithinInterval(d.createdAt, { start: thisMonthStart, end: thisMonthEnd })
  );

  const pendingPrevWeek = appointmentsPrevWeek.filter(
    a => a.status === AppointmentStatus.pending
  );

  const pendingAppointments = appointments.filter(
    a => a.status === AppointmentStatus.pending
  );

  const prevCities = users
    .filter(u =>
      isWithinInterval(u.createdAt, {
        start: prevMonthStart,
        end: prevMonthEnd
      })
    )
    .map(u => u.city);

  const appointmentChange = await formatChange({
    previous: appointmentsThisWeek.length,
    current: appointmentsPrevWeek.length
  });

  const pendingChange = await formatChange({
    current: pendingAppointments.length,
    previous: pendingPrevWeek.length
  });

  const doctorChange = await formatChange({
    previous: doctorsThisMonth.length,
    current: doctorsPrevMonth.length
  });

  const cities = users.map(u => u.city).filter((c): c is string => Boolean(c));
  const cityChange = await formatChange({
    current: prevCities.length,
    previous: cities.length
  });

  return [
    {
      subtitle: 'Appointments scheduled this week',
      description: 'Appointments This Week',
      summary: 'Week over week comparison',
      title: appointmentsThisWeek.length,
      action: appointmentChange
    },
    {
      subtitle: `${doctors.length} doctors currently registered`,
      summary: 'Change since last month',
      description: 'Active Doctors',
      title: doctors.length,
      action: doctorChange
    },
    {
      subtitle: `${pendingAppointments.length} awaiting confirmation`,
      description: 'Pending Appointments',
      title: pendingAppointments.length,
      summary: 'Pending bookings trend',
      action: pendingChange
    },
    {
      subtitle: cities.map(c => capitalize(c)).join(', '),
      summary: 'Change in service coverage',
      description: 'Cities Served',
      title: cities.length,
      action: cityChange
    }
  ];
}

export async function getUserDashboardCards(userId: string) {
  const [doctors, appointments, specialities] = await Promise.all([
    prisma.user.findMany({ where: { roles: { some: { name: 'doctor' } } } }),
    prisma.appointment.findMany({ where: { patientId: userId } }),
    prisma.speciality.findMany({ select: { name: true } })
  ]);

  const upcoming = appointments.filter(
    a => isFuture(a.date) && a.status !== 'cancelled'
  );

  const completed = appointments.filter(
    a => isPast(a.date) && a.status === 'confirmed'
  );

  return [
    {
      subtitle: `${doctors.length} medical professionals.`,
      summary: 'Available for consultation',
      description: 'Available Doctors',
      title: doctors.length.toString(),
      action: doctors.length
    },
    {
      subtitle: `${completed.length} appointments completed.`,
      summary: 'Track your healthcare history',
      description: 'Completed Appointments',
      action: completed.length,
      title: completed.length
    },
    {
      subtitle: specialities.map(s => capitalize(s.name)).join(', '),
      summary: 'More expertise now available',
      description: 'Available Specialties',
      action: `${specialities.length}`,
      title: specialities.length
    },
    {
      subtitle: `You have ${upcoming.length} upcoming appointments.`,
      summary: 'Stay prepared for your next visit',
      description: 'Upcoming Appointments',
      title: upcoming.length.toString(),
      action: upcoming.length
    }
  ];
}

export async function getMonthlyAppointmentData(params: {
  userId: string;
  year?: number;
}) {
  const data = Array.from({ length: 12 }, (_, i) => ({
    month: format(setMonth(new Date(), i), 'MMMM').slice(3),
    appointments: 0
  }));

  const { year = new Date().getFullYear(), userId } = params;

  const appointments = await prisma.appointment.findMany({
    where: {
      date: {
        gte: startOfYear(new Date(year, 0, 1)),
        lt: endOfYear(new Date(year, 11, 31))
      },
      patientId: userId
    },
    select: { doctorId: true, status: true, date: true }
  });

  appointments.forEach(a => data[a.date.getMonth()]!.appointments++);
  return data;
}

export async function getMonthlyUserData(year = new Date().getFullYear()) {
  const users = await prisma.user.findMany({
    where: {
      createdAt: {
        gte: startOfYear(new Date(year, 0, 1)),
        lt: endOfYear(new Date(year, 11, 31))
      }
    },
    select: { createdAt: true }
  });

  const data = Array.from({ length: 12 }, (_, i) => ({
    month: format(setMonth(new Date(), i), 'MMMM').slice(3),
    users: 0
  }));

  users.forEach(user => data[user.createdAt.getMonth()]!.users++);
  return data;
}

async function formatChange(params: { previous: number; current: number }) {
  const { previous, current } = params;

  if (!previous && current > 0) return '+100%';
  if (!previous && !current) return '0%';

  const diff = ((current - previous) / previous) * 100;
  const sign = diff > 0 ? '+' : String();

  return `${sign}${diff.toFixed(1)}%`;
}
