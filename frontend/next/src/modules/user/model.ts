import { type User, Gender } from '@prisma/client';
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

export const userModel = toFactoryResults({ user });
export type UserModel = ModelType<typeof userModel>;
