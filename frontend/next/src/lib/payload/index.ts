import { AppointmentStatus, Gender, Day } from '@prisma/client';
import { z } from 'zod';

import type { ModelType } from '@/lib/types';

import { toFactoryResults } from '@/lib/utils';
import { env } from '@/lib/config';

function doctor() {
  return z.object({
    timings: z.array(
      z.object({
        time: z
          .string()
          .regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
          .trim()
          .toLowerCase(),
        id: z.string().nonempty().toLowerCase().trim(),
        duration: z.coerce.number().positive(),
        day: z.enum(Day)
      })
    ),
    phone: z
      .string()
      .regex(/^\+?\d{10,15}$/)
      .toLowerCase()
      .trim(),
    specialities: z.array(z.string().nonempty().toLowerCase().trim()).min(1),
    cover: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    image: z.union([z.string().toLowerCase().trim(), z.file()]).nullish(),
    name: z.string().nonempty().toLowerCase().trim(),
    experience: z.coerce.number().positive(),
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim(),
    city: z.string().toLowerCase().trim(),
    gender: z.enum(Gender)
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

function doctorProfile() {
  return doctor().extend({
    emailVerified: z.enum(['yes', 'no']).optional(),
    password: z.string().nonempty().trim()
  });
}

function login() {
  return z.object({
    password: z.string().nonempty().trim(),
    email: z.email().toLowerCase().trim()
  });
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
