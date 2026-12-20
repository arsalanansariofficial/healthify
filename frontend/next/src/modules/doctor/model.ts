import { type Speciality, type TimeSlot, Day } from '@prisma/client';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { toFactoryResults } from '@/lib/utils';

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

export const doctorModel = toFactoryResults({ speciality, timeSlot });
export type DoctorModel = ModelType<typeof doctorModel>;
