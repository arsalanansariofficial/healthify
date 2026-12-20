import bcrypt from 'bcrypt-mini';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { payload as client } from '@/modules/user/client/payload';
import { toFactoryResults } from '@/lib/utils';
import { clean } from '@/modules/user/server';
import { upload } from '@/modules/file';
import prisma from '@/lib/prisma';

function update() {
  return client.update
    .refine(({ email, id }) =>
      prisma.user
        .findUniqueOrThrow({ where: { id } })
        .then(async user => {
          if (!email || email === user.email) return true;
          return !(await prisma.user.findUnique({ where: { email } }));
        })
        .catch()
    )
    .transform(value =>
      prisma.user
        .findUniqueOrThrow({ where: { id: value.id } })
        .then(async user => {
          let { emailVerified, password, image, cover, email } = value;

          if (image !== undefined) image = await upload(user.image, image);
          if (cover !== undefined) cover = await upload(user.cover, cover);
          if (email && email !== user.email) emailVerified = null;
          if (password) password = bcrypt.hashSync(password, 10);
          if (email === user.email) email = undefined;

          return { ...value, emailVerified, password, image, cover, email };
        })
    );
}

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

export const payload = toFactoryResults({ removeMany, update, remove });
export type Payload = ModelType<typeof payload>;
