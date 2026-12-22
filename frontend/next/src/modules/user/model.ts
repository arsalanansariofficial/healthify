import {
  type Speciality,
  type TimeSlot,
  type User,
  Gender,
  Day
} from '@prisma/client';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { toFactoryResults } from '@/lib/utils';

function user() {
  return z.toZod<User>()(
    z.object({
      phone: z
        .string()
        .regex(/^\+?\d{10,15}$/)
        .nullable(),
      experience: z.coerce.number().positive().nullable(),
      name: z.string().toLowerCase().trim().nullable(),
      emailVerified: z.date().nullable(),
      gender: z.enum(Gender).nullable(),
      password: z.string().nullable(),
      image: z.string().nullable(),
      cover: z.string().nullable(),
      city: z.string().nullable(),
      bio: z.string().nullable(),
      hasOAuth: z.boolean(),
      updatedAt: z.date(),
      createdAt: z.date(),
      email: z.email(),
      id: z.uuid()
    })
  );
}

function timeSlot() {
  return z.toZod<TimeSlot>()(
    z.object({
      time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
      duration: z.coerce.number().positive(),
      userId: z.uuid().nullable(),
      updatedAt: z.date(),
      createdAt: z.date(),
      day: z.enum(Day),
      id: z.uuid()
    })
  );
}

function speciality() {
  return z.toZod<Speciality>()(
    z.object({
      name: z.string().toLowerCase().trim(),
      updatedAt: z.date(),
      createdAt: z.date(),
      id: z.uuid()
    })
  );
}

export const userModel = toFactoryResults({ speciality, timeSlot, user });
export type UserModel = ModelType<typeof userModel>;
