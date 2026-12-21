import type { User } from '@prisma/client';

import bcrypt from 'bcrypt-mini';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { userModel } from '@/modules/user/model';
import { remove, upload } from '@/modules/file';
import { toFactoryResults } from '@/lib/utils';
import prisma from '@/lib/prisma';

function $update() {
  return update()
    .refine(async ({ email, id }) => {
      const user = await prisma.user.findUnique({ where: { id } });
      if (!email || email === user?.email) return true;

      const $user = await prisma.user.findUnique({ where: { email } });
      return !$user;
    })
    .transform(async value => {
      const user = await prisma.user.findUniqueOrThrow({
        where: { id: value.id }
      });

      let { password, cover, image, email } = value;

      if (password) password = bcrypt.hashSync(password, 10);
      if (email !== user.email) value.emailVerified = null;
      if (email && email === user.email) email = undefined;
      if (!password) password = undefined;

      cover = await upload({ replaceWith: cover, url: user.cover });
      image = await upload({ replaceWith: image, url: user.image });

      return { ...value, password, cover, image, email };
    });
}

function $removeMany() {
  return z
    .array(z.uuid())
    .refine(async ids => {
      const users = await prisma.user.findMany({ where: { id: { in: ids } } });
      return users.length === ids.length;
    })
    .transform(async ids => {
      const users = await prisma.user.findMany({ where: { id: { in: ids } } });
      return await Promise.all(users.flatMap(clean)).then(() => users);
    });
}

function $remove() {
  return z
    .uuid()
    .refine(async id => await prisma.user.findUniqueOrThrow({ where: { id } }))
    .transform(async id => {
      const user = await prisma.user.findUniqueOrThrow({ where: { id } });
      return await clean(user).then(() => user);
    });
}

function update() {
  return userModel.user
    .partial()
    .extend({
      image: z.string().toLowerCase().trim().or(z.file()).nullish(),
      cover: z.string().toLowerCase().trim().or(z.file()).nullish(),
      id: z.uuid()
    });
}

async function clean(user: User) {
  return Promise.all([user.cover, user.image, user.bio].map(remove));
}

export const userPayload = toFactoryResults({
  $removeMany,
  $update,
  $remove,
  update
});

export type UserPayload = ModelType<typeof userPayload>;
