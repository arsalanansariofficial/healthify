import z from 'zod';

import type { ModelType } from '@/lib/types';

import { toFactoryResults } from '@/lib/utils';
import { clean } from '@/modules/user';
import prisma from '@/lib/prisma';

function removeMany() {
  return z
    .array(z.uuid())
    .refine(ids =>
      prisma.user
        .findMany({ where: { id: { in: ids } } })
        .then(users => users.length === ids.length)
        .catch()
    )
    .transform(ids =>
      prisma.user
        .findMany({ where: { id: { in: ids } } })
        .then(async users => {
          await Promise.all(users.flatMap(clean));
          return users;
        })
        .catch(() => undefined)
    );
}

function remove() {
  return z
    .uuid()
    .refine(id =>
      prisma.user.findUnique({ where: { id } }).then(Boolean).catch()
    )
    .transform(id =>
      prisma.user
        .findUniqueOrThrow({ where: { id } })
        .then(async user => {
          await clean(user);
          return user;
        })
        .catch(() => undefined)
    );
}

export const payload = toFactoryResults({ removeMany, remove });
export type Payload = ModelType<typeof payload>;
