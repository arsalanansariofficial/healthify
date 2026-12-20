import z from 'zod';

import type { ModelType } from '@/lib/types';

import { userPayload } from '@/modules/user/client/payload';
import { model } from '@/modules/doctor/client/model';
import { toFactoryResults } from '@/lib/utils';

function update() {
  return userPayload.update.extend({
    specialities: z.uuid().array().min(1).or(model.speciality.array()),
    timings: model.timeSlot.partial({ userId: true }).array().min(1)
  });
}

export const doctorPayload = toFactoryResults({ update });
export type DoctorPayload = ModelType<typeof doctorPayload>;
