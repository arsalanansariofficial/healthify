import z from 'zod';

import type { ModelType } from '@/lib/types';

import { userPayload } from '@/modules/user/payload';
import { doctorModel } from '@/modules/doctor/model';
import { toFactoryResults } from '@/lib/utils';

function update() {
  return userPayload.update.extend({
    timings: doctorModel.timeSlot.partial({ userId: true }).array().min(1),
    specialities: z.uuid().array().min(1)
  });
}

export const doctorPayload = toFactoryResults({ update });
export type DoctorPayload = ModelType<typeof doctorPayload>;
