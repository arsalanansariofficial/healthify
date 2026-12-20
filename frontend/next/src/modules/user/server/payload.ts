import bcrypt from 'bcrypt-mini';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { userPayload } from '@/modules/user/client/payload';
import { toFactoryResults } from '@/lib/utils';
import { clean } from '@/modules/user/server';
import { upload } from '@/modules/file';
import prisma from '@/lib/prisma';

function update() {
  return userPayload.update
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
          let { password, cover, image, email } = value;

          if (password) password = bcrypt.hashSync(password, 10);
          if (email !== user.email) value.emailVerified = null;
          if (email && email === user.email) email = undefined;
          if (!password) password = undefined;

          cover = await upload({ replaceWith: cover, url: user.cover });
          image = await upload({ replaceWith: image, url: user.image });

          return { ...value, password, cover, image, email };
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

export const $userPayload = toFactoryResults({ removeMany, update, remove });
export type $UserPayload = ModelType<typeof $userPayload>;
