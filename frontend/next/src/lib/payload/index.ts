import { AppointmentStatus, Gender, Day } from '@prisma/client';
import bcrypt from 'bcrypt-mini';
import { z } from 'zod';

import type { ModelType } from '@/lib/types';

import { toFactoryResults } from '@/lib/utils';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

function doctor() {
  return z.object({
    timings: z.array(
      z.object({
        time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
        duration: z.coerce.number().positive(),
        id: z.string().nonempty().trim(),
        day: z.enum(Day)
      })
    ),
    phone: z
      .string()
      .regex(/^\+?\d{10,15}$/)
      .nullish(),
    specialities: z.array(z.string().nonempty().toLowerCase().trim()).min(1),
    cover: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    image: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    name: z.string().nonempty().toLowerCase().trim().nullish(),
    experience: z.coerce.number().positive().nullish(),
    city: z.string().toLowerCase().trim().nullish(),
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim(),
    gender: z.enum(Gender).nullish()
  });
}

function appointmentSummary() {
  return z.object({
    reports: z.array(
      z.union([
        z.object({
          name: z.string(),
          size: z.number(),
          type: z.string(),
          url: z.string(),
          id: z.string()
        }),
        z.string(),
        z.file()
      ])
    ),
    phone: z
      .string()
      .regex(/^\+?\d{10,15}$/)
      .toLowerCase()
      .trim(),
    timeSlotId: z.string().nonempty().toLowerCase().trim(),
    patientId: z.string().nonempty().toLowerCase().trim(),
    doctorId: z.string().nonempty().toLowerCase().trim(),
    name: z.string().min(5).toLowerCase().trim(),
    notes: z.string().toLowerCase().trim(),
    email: z.email().toLowerCase().trim(),
    city: z.string().toLowerCase().trim(),
    status: z.enum(AppointmentStatus),
    date: z.date()
  });
}

function userProfile() {
  return z.object({
    phone: z
      .string()
      .regex(/^\+?\d{10,15}$/)
      .toLowerCase()
      .trim(),
    cover: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    image: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    name: z.string().nonempty().toLowerCase().trim(),
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim(),
    city: z.string().toLowerCase().trim(),
    gender: z.enum(Gender)
  });
}

function appointment() {
  return z.object({
    phone: z
      .string()
      .regex(/^\+?\d{10,15}$/)
      .toLowerCase()
      .trim(),
    date: z.date().min(env.MIN_THRESHOLD).max(env.MAX_THRESHOLD),
    doctor: z.string().nonempty().toLowerCase().trim(),
    name: z.string().nonempty().toLowerCase().trim(),
    time: z.string().nonempty().toLowerCase().trim(),
    notes: z.string().toLowerCase().trim(),
    email: z.email().toLowerCase().trim(),
    city: z.string().toLowerCase().trim()
  });
}

function $signup() {
  return signup()
    .refine(
      async ({ email }) =>
        !(await prisma.user.findUniqueOrThrow({ where: { email } }))
    )
    .transform(v => ({
      ...v,
      roles: {
        password: bcrypt.hashSync(v.password, 10),
        connect: { name: 'user' }
      }
    }));
}

function user() {
  return z.object({
    name: z.string().nonempty().toLowerCase().trim(),
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim(),
    emailVerified: z.enum(['yes', 'no'])
  });
}

function signup() {
  return z.object({
    name: z.string().nonempty().toLowerCase().trim(),
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim()
  });
}

function rolePermissions() {
  return z.object({
    permissions: z.array(z.string().nonempty().toLowerCase().trim()),
    name: z.string().nonempty().toLowerCase().trim()
  });
}

function userRoles() {
  return z.object({
    roles: z.array(z.string().nonempty().toLowerCase().trim()).min(1),
    id: z.string().nonempty().toLowerCase().trim()
  });
}

function login() {
  return z.object({
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim()
  });
}

function doctorProfile() {
  return doctor().extend({ password: z.string().nonempty().trim().nullish() });
}

function name() {
  return z.object({ name: z.string().nonempty().toLowerCase().trim() });
}

function email() {
  return z.object({ email: z.email().toLowerCase().trim() });
}

function bio() {
  return z.object({ bio: z.string().trim() });
}

function seed() {
  return z.object({});
}

export const payload = toFactoryResults({
  appointmentSummary,
  rolePermissions,
  doctorProfile,
  userProfile,
  appointment,
  userRoles,
  $signup,
  signup,
  doctor,
  login,
  email,
  user,
  name,
  seed,
  bio
});

export type Payload = ModelType<typeof payload>;
