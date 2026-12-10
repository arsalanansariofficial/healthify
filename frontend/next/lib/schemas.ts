import { AppointmentStatus, Gender, Day } from '@prisma/client';
import { z } from 'zod';

import { positive, required, getDate, valid, exp, min } from '@/lib/utils';

import { env } from './config';

export const loginSchema = z.object({
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase()
});

export const rolePermissionsSchema = z.object({
  permissions: z.array(
    z
      .string({ error: valid('permission') })
      .nonempty(required('permission'))
      .trim()
      .toLowerCase()
  ),
  name: z
    .string({ error: valid('role') })
    .nonempty(required('role'))
    .trim()
    .toLowerCase()
});

const pharmaBaseSchema = z.object({
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  description: z
    .string({ error: valid('name') })
    .trim()
    .toLowerCase()
});

export const signupSchema = z.object({
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase()
});

export const userRolesSchema = z.object({
  roles: z
    .array(
      z
        .string({ error: valid('role') })
        .nonempty(required('role'))
        .trim()
        .toLowerCase()
    )
    .min(1),
  id: z
    .string({ error: valid('id') })
    .nonempty(required('id'))
    .trim()
    .toLowerCase()
});

export const pharmaCodeSchema = z.object({
  code: z
    .string({ error: valid('code') })
    .nonempty(required('code'))
    .trim()
    .toLowerCase(),
  frequency: z.coerce
    .number({ error: valid('frequency') })
    .positive(positive('frequency')),
  description: z
    .string({ error: valid('name') })
    .trim()
    .toLowerCase()
});

export const userSchema = z.object({
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  emailVerified: z.enum(['yes', 'no'])
});

export const hospitalSchema = z.object({
  phone: z
    .string({ error: valid('phone') })
    .regex(/^\+?\d{10,15}$/, { error: exp('phone', '+919876543210') })
    .trim()
    .toLowerCase(),
  hospitalDepartments: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  hospitalMemberships: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  doctors: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  address: z
    .string({ error: valid('address') })
    .trim()
    .toLowerCase(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  city: z
    .string({ error: valid('city') })
    .trim()
    .toLowerCase(),
  isAffiliated: z.enum(['yes', 'no'])
});

export const userProfileSchema = z.object({
  phone: z
    .string({ error: valid('phone') })
    .regex(/^\+?\d{10,15}$/, { error: exp('phone', '+919876543210') })
    .trim()
    .toLowerCase(),
  cover: z.union([
    z
      .string({ error: valid('file') })
      .trim()
      .toLowerCase(),
    z.file()
  ]),
  image: z.union([
    z
      .string({ error: valid('file') })
      .trim()
      .toLowerCase(),
    z.file()
  ]),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  city: z
    .string({ error: valid('city') })
    .trim()
    .toLowerCase(),
  gender: z.enum(Gender)
});

export const appointmentSchema = z.object({
  date: z
    .date('Date should be valid.')
    .min(env.MIN_THRESHOLD as Date, {
      error: `Date must be greater than ${getDate(env.MIN_THRESHOLD.toString(), false, false)}`
    })
    .max(env.MAX_THRESHOLD as Date, {
      error: `Date must be less than ${getDate(env.MAX_THRESHOLD.toString(), false, false)}`
    }),
  phone: z
    .string({ error: valid('phone') })
    .regex(/^\+?\d{10,15}$/, { error: exp('phone', '+919876543210') })
    .trim()
    .toLowerCase(),
  doctor: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  time: z
    .string({ error: valid('time') })
    .nonempty(required('time'))
    .trim()
    .toLowerCase(),
  notes: z
    .string({ error: valid('notes') })
    .trim()
    .toLowerCase(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  city: z
    .string({ error: valid('name') })
    .trim()
    .toLowerCase()
});

export const doctorSchema = z.object({
  timings: z.array(
    z.object({
      time: z
        .string({ error: valid('time') })
        .regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, {
          error: exp('time', '10:00 AM')
        })
        .trim()
        .toLowerCase(),
      id: z
        .string({ error: valid('id') })
        .nonempty(required('id'))
        .trim()
        .toLowerCase(),
      duration: z.coerce
        .number({ error: valid('duration') })
        .positive(positive('duration')),
      day: z.enum(Day, { error: valid('day') })
    })
  ),
  specialities: z
    .array(
      z
        .string({ error: valid('id') })
        .nonempty(required('id'))
        .trim()
        .toLowerCase()
    )
    .min(1),
  phone: z
    .string({ error: valid('phone') })
    .regex(/^\+?\d{10,15}$/, { error: exp('phone', '+919876543210') })
    .trim()
    .toLowerCase(),
  cover: z.union([
    z
      .string({ error: valid('file') })
      .trim()
      .toLowerCase(),
    z.file()
  ]),
  image: z.union([
    z
      .string({ error: valid('file') })
      .trim()
      .toLowerCase(),
    z.file()
  ]),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase(),
  experience: z.coerce
    .number({ error: valid('experience') })
    .positive(positive('experience')),
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  city: z
    .string({ error: valid('city') })
    .trim()
    .toLowerCase(),
  gender: z.enum(Gender)
});

export const nameSchema = z.object({
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase()
});

export const doctorProfileSchema = doctorSchema.extend({
  password: z
    .string({ error: valid('password') })
    .nonempty(required('password'))
    .trim(),
  emailVerified: z.enum(['yes', 'no']).optional()
});

export const emailSchema = z.object({
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase()
});

export const bioSchema = z.object({
  bio: z
    .string({ error: valid('bio') })
    .trim()
    .toLowerCase()
});

export const roleSchema = nameSchema;
export const seedSchema = z.object({});

export const permissionSchema = nameSchema;

export const pharmaSaltSchema = pharmaBaseSchema;
export const pharmaBrandSchema = pharmaBaseSchema;

export const medicationFormSchema = pharmaBaseSchema;
export const pharmaManufacturerSchema = pharmaBaseSchema;

export const facilitySchema = z.object({
  departments: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase()
});

export const departmentSchema = z.object({
  facilities: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  hospitals: z.array(
    z
      .string({ error: valid('id') })
      .nonempty(required('id'))
      .trim()
      .toLowerCase()
  ),
  name: z
    .string({ error: valid('name') })
    .nonempty(required('name'))
    .trim()
    .toLowerCase()
});

export const appointmentSummarySchema = z.object({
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
    .string({ error: valid('phone') })
    .regex(/^\+?\d{10,15}$/, { error: exp('phone', '+919876543210') })
    .trim()
    .toLowerCase(),
  patientId: z
    .string({ error: valid('patient') })
    .nonempty({ error: required('patient') })
    .trim()
    .toLowerCase(),
  timeSlotId: z
    .string({ error: valid('timing') })
    .nonempty({ error: required('timing') })
    .trim()
    .toLowerCase(),
  doctorId: z
    .string({ error: valid('doctor') })
    .nonempty({ error: required('doctor') })
    .trim()
    .toLowerCase(),
  name: z
    .string({ error: valid('name') })
    .min(5, min('name', 5))
    .trim()
    .toLowerCase(),
  notes: z
    .string({ error: valid('notes') })
    .trim()
    .toLowerCase(),
  email: z
    .email({ error: valid('email') })
    .trim()
    .toLowerCase(),
  city: z
    .string({ error: valid('city') })
    .trim()
    .toLowerCase(),
  date: z.date({ error: valid('date') }),
  status: z.enum(AppointmentStatus)
});

export const model = {
  appointmentSummarySchema,
  pharmaManufacturerSchema,
  rolePermissionsSchema,
  medicationFormSchema,
  doctorProfileSchema,
  userProfileSchema,
  appointmentSchema,
  pharmaBrandSchema,
  pharmaCodeSchema,
  permissionSchema,
  pharmaSaltSchema,
  departmentSchema,
  userRolesSchema,
  hospitalSchema,
  facilitySchema,
  signupSchema,
  doctorSchema,
  loginSchema,
  emailSchema,
  userSchema,
  nameSchema,
  roleSchema,
  seedSchema,
  bioSchema
};

export type ModelType<T> = { [k in keyof T]: z.infer<T[k]> };
export type Model = ModelType<typeof model>;
