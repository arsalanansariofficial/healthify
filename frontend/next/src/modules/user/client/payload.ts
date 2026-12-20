import z from 'zod';

import type { ModelType } from '@/lib/types';

import { model } from '@/modules/user/client/model';
import { toFactoryResults } from '@/lib/utils';

function update() {
  return model.user
    .partial()
    .extend({
      image: z.string().toLowerCase().trim().or(z.file()).nullish(),
      cover: z.string().toLowerCase().trim().or(z.file()).nullish(),
      id: z.uuid()
    });
}

export const payload = toFactoryResults({ update });
export type Payload = ModelType<typeof payload>;
