import z from 'zod';

import type { ModelType } from '@/lib/types';

import { userModel } from '@/modules/user/client/model';
import { toFactoryResults } from '@/lib/utils';

function update() {
  return userModel.user
    .partial()
    .extend({
      image: z.string().toLowerCase().trim().or(z.file()).nullish(),
      cover: z.string().toLowerCase().trim().or(z.file()).nullish(),
      id: z.uuid()
    });
}

export const userPayload = toFactoryResults({ update });
export type UserPayload = ModelType<typeof userPayload>;
