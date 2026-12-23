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
  isPast,
  format
} from 'date-fns';
import { AppointmentStatus } from '@prisma/client';
import { capitalize } from 'moderndash';

import { formatChange } from '@/lib/utils';
import prisma from '@/lib/prisma';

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

  const appointmentChange = formatChange({
    previous: appointmentsThisWeek.length,
    current: appointmentsPrevWeek.length
  });

  const pendingChange = formatChange({
    current: pendingAppointments.length,
    previous: pendingPrevWeek.length
  });

  const doctorChange = formatChange({
    previous: doctorsThisMonth.length,
    current: doctorsPrevMonth.length
  });

  const cities = users.map(u => u.city).filter((c): c is string => Boolean(c));
  const cityChange = formatChange({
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
