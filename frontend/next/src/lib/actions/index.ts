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
import { writeFile, unlink, mkdir } from 'fs/promises';
import { AppointmentStatus } from '@prisma/client';
import { capitalize } from 'moderndash';
import { AuthError } from 'next-auth';
import nodemailer from 'nodemailer';
import bcrypt from 'bcrypt-mini';
import path from 'path';

import { signupSchema, loginSchema, type Model } from '@/lib/payload';
import { formatChange, catchErrors, ApiError } from '@/lib/utils';
import { signIn } from '@/lib/auth';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
];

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
    prisma.user.findMany({ where: { roles: { some: { name: 'doctor' } } } })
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

export async function verifyToken(id: string) {
  try {
    const result = await prisma.$transaction(async transaction => {
      const token = await transaction.token.findUnique({ where: { id } });
      if (!token) return { message: 'Invalid inputs.', success: false };

      const hasExpired = new Date(token.expires) < new Date();
      if (hasExpired) return { message: 'Invalid inputs.', success: false };

      const user = await transaction.user.findUnique({
        where: { id: token.userId }
      });

      if (!user) return { message: 'Invalid inputs.', success: false };
      await transaction.user.update({
        data: { emailVerified: new Date() },
        where: { id: user.id }
      });

      await transaction.token.delete({ where: { id: token.id } });
      return { hasExpired, token, user };
    });

    if (!result?.token)
      return { message: 'Auth token not found.', success: false };

    if (!result?.user) return { message: 'Email not found.', success: false };

    if (result?.hasExpired)
      return { message: 'Token expired.', success: false };

    return {
      message: 'Email verified.',
      email: result.user.email,
      success: true
    };
  } catch (error) {
    return { email: undefined, ...catchErrors(error as Error) };
  }
}

export async function loginWithCredentials(params: {
  data: Model['loginSchema'];
  redirectTo?: string;
}) {
  const user = await prisma.user.findUnique({
    where: { email: params.data.email }
  });

  if (!user) throw new ApiError({ message: 'Email not found.' });

  if (!user.emailVerified) {
    const token = await generateToken(user.id);
    if (!token) throw new ApiError({ message: 'Failed to generate token.' });

    const emailSent = await sendEmail({
      body: `<p>Click <a href='${env.BASE_URL}/verify?token=${token.id}'>here</a> to verify your email.</p>`,
      subject: 'Verify your account.',
      to: params.data.email
    });

    if (!emailSent) throw new ApiError({ message: 'Failed to send email.' });
    return 'Please confirm your email to login.';
  }

  try {
    await signIn('credentials', {
      redirectTo: params.redirectTo || '/dashboard',
      password: params.data.password,
      email: params.data.email
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === 'CredentialsSignin')
      throw new ApiError({ message: 'Invalid credentials.' });
    throw error;
  }

  return 'Login successful.';
}

export async function signup(params: {
  data: Model['signupSchema'];
  redirectTo?: string;
}) {
  const result = signupSchema.safeParse(params.data);
  if (!result.success) throw new ApiError({ message: 'Invalid inputs.' });

  const user = await prisma.user.findUnique({
    where: { email: result.data.email as string }
  });

  if (user)
    throw new ApiError({
      message: 'Email already registered, please login to continue.'
    });

  await prisma.user.create({
    data: {
      roles: {
        connectOrCreate: { create: { name: 'user' }, where: { name: 'user' } }
      },
      password: bcrypt.hashSync(result.data.password, 10),
      email: result.data.email,
      name: result.data.name
    }
  });

  return loginWithCredentials({
    redirectTo: params.redirectTo,
    data: params.data
  });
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

  const data = MONTHS.map(month => ({ appointments: 0, month }));

  appointments.forEach(appointment => {
    data[appointment.date.getMonth()]!.appointments++;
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

  const data = MONTHS.map(month => ({ users: 0, month }));
  users.forEach(user => data[user.createdAt.getMonth()]!.users++);

  return data;
}

export async function generateToken(userId: string) {
  return await prisma.$transaction(async transaction => {
    const token = await transaction.token.findUnique({ where: { userId } });
    if (token) await transaction.token.delete({ where: { userId } });
    return await transaction.token.create({
      data: {
        expires: new Date(Date.now() + env.SESSION_EXPIRES_AT * 1000),
        userId
      }
    });
  });
}

export async function login(params: {
  data: Model['loginSchema'];
  redirectTo?: string;
}) {
  const result = loginSchema.safeParse(params.data);
  if (!result.success) throw new ApiError({ message: 'Invalid inputs.' });
  return await loginWithCredentials(params);
}

export async function sendEmail(params: {
  subject: string;
  body: string;
  to: string;
}) {
  const { subject, body, to } = params;
  const transporter = nodemailer.createTransport(env.SMTP_URL);
  return await transporter.sendMail({ html: body, subject, to });
}

export async function saveFile(file: File) {
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(
    path.join(env.UPLOAD_DIR, file.name),
    Buffer.from(await file.arrayBuffer())
  );
}

export async function removeFile(slug: string) {
  await unlink(path.join(env.UPLOAD_DIR, slug));
}
