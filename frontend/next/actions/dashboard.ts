'use server';

import {
  isWithinInterval,
  startOfMonth,
  startOfYear,
  startOfWeek,
  endOfMonth,
  endOfYear,
  endOfWeek,
  subMonths,
  subWeeks,
  isFuture,
  isPast
} from 'date-fns';
import { AppointmentStatus } from '@prisma/client';
import { capitalize } from 'moderndash';

import { formatChange } from '@/lib/utils';
import { ROLES } from '@/constants/roles';
import { DATES } from '@/constants/date';
import prisma from '@/lib/prisma';

export async function getDashboardCards() {
  const now = new Date();

  const thisWeekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });

  const prevWeekEnd = subWeeks(thisWeekEnd, 1);
  const prevWeekStart = subWeeks(thisWeekStart, 1);

  const thisMonthEnd = endOfMonth(now);
  const thisMonthStart = startOfMonth(now);
  const prevMonthEnd = subMonths(thisMonthEnd, 1);
  const prevMonthStart = subMonths(thisMonthStart, 1);

  const [appointments, users] = await Promise.all([
    prisma.appointment.findMany({ select: { status: true, date: true } }),
    prisma.user.findMany({ include: { roles: true } })
  ]);

  const doctors = users.filter(u =>
    u.roles.map(r => r.name).includes(ROLES.DOCTOR as string)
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

  const pendingAppointments = appointments.filter(
    a => a.status === AppointmentStatus.pending
  );

  const pendingPrevWeek = appointmentsPrevWeek.filter(
    a => a.status === AppointmentStatus.pending
  );

  const cities = new Set(users.map(u => u.city).filter(Boolean));

  const prevCities = new Set(
    users
      .filter(u =>
        isWithinInterval(u.createdAt, {
          start: prevMonthStart,
          end: prevMonthEnd
        })
      )
      .map(u => u.city)
      .filter(Boolean)
  );

  const doctorChange = formatChange(
    doctorsThisMonth.length,
    doctorsPrevMonth.length
  );

  const pendingChange = formatChange(
    pendingPrevWeek.length,
    pendingAppointments.length
  );

  const appointmentChange = formatChange(
    appointmentsThisWeek.length,
    appointmentsPrevWeek.length
  );

  const cityChange = formatChange(cities.size, prevCities.size);

  return [
    {
      title: appointmentsThisWeek.length.toString(),
      subtitle: 'Appointments scheduled this week',
      description: 'Appointments This Week',
      summary: 'Week over week comparison',
      action: appointmentChange
    },
    {
      subtitle: `${doctors.length} doctors currently registered`,
      summary: 'Change since last month',
      title: doctors.length.toString(),
      description: 'Active Doctors',
      action: doctorChange
    },
    {
      subtitle: `${pendingAppointments.length} awaiting confirmation`,
      title: pendingAppointments.length.toString(),
      description: 'Pending Appointments',
      summary: 'Pending bookings trend',
      action: pendingChange
    },
    {
      subtitle: Array.from(cities)
        .map(c => capitalize(c as string))
        .join(', '),
      summary: 'Change in service coverage',
      title: cities.size.toString(),
      description: 'Cities Served',
      action: cityChange
    }
  ];
}

export async function getUserDashboardCards(userId: string) {
  const [specialities, appointments, doctors] = await Promise.all([
    prisma.speciality.findMany({ select: { name: true } }),
    prisma.appointment.findMany({ where: { patientId: userId } }),
    prisma.user.findMany({
      where: { roles: { some: { name: ROLES.DOCTOR as string } } }
    })
  ]);

  const upcoming = appointments.filter(
    a => isFuture(a.date) && a.status !== AppointmentStatus.cancelled
  );

  const completed = appointments.filter(
    a => isPast(a.date) && a.status === AppointmentStatus.confirmed
  );

  return [
    {
      action: doctors.length
        ? `+${((doctors.length / doctors.length) * 100).toFixed(0)}%`
        : '+0%',
      subtitle: `${doctors.length} medical professional${doctors.length > 1 ? 's' : String()}`,
      summary: 'Available for consultation',
      description: 'Available Doctors',
      title: doctors.length.toString()
    },
    {
      action: completed.length
        ? `+${((completed.length / (appointments.length || 1)) * 100).toFixed(0)}%`
        : '+0%',
      subtitle: `${completed.length} appointment${completed.length > 1 ? 's' : ''} completed`,
      summary: 'Track your healthcare history',
      description: 'Completed Appointments',
      title: completed.length.toString()
    },
    {
      action: specialities.length ? `+${specialities.length}` : '+0',
      subtitle: specialities.map(s => capitalize(s.name)).join(', '),
      summary: 'More expertise now available',
      title: specialities.length.toString(),
      description: 'Available Specialties'
    },
    {
      action: upcoming.length
        ? `+${((upcoming.length / (appointments.length || 1)) * 100).toFixed(0)}%`
        : '+0%',
      subtitle: `You have ${upcoming.length} upcoming appointment${upcoming.length > 1 ? 's' : String()}`,
      summary: 'Stay prepared for your next visit',
      description: 'Upcoming Appointments',
      title: upcoming.length.toString()
    }
  ];
}

export async function getMonthlyAppointmentData(
  userId: string,
  year: number = new Date().getFullYear()
) {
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

  const data = DATES.MONTHS.map(month => ({ appointments: 0, month }));

  appointments.forEach(appointment => {
    data[appointment.date.getMonth()].appointments++;
  });

  return data;
}

export async function getMonthlyUserData(
  year: number = new Date().getFullYear()
) {
  const users = await prisma.user.findMany({
    where: {
      createdAt: {
        gte: startOfYear(new Date(year, 0, 1)),
        lt: endOfYear(new Date(year, 11, 31))
      }
    },
    select: { createdAt: true }
  });

  const data = DATES.MONTHS.map(month => ({ users: 0, month }));
  users.forEach(user => data[user.createdAt.getMonth()].users++);

  return data;
}
