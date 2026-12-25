import type { User } from '@prisma/client';

import bcrypt from 'bcrypt-mini';
import z from 'zod';

import type { ModelType } from '@/lib/types';

import { withoutDuplicates, toFactoryResults } from '@/lib/utils';
import { replace, remove, write } from '@/modules/file';
import { userModel } from '@/modules/user/model';
import prisma from '@/lib/prisma';

function $update() {
  return update()
    .refine(async value => {
      const user = await prisma.user.findUnique({ where: { id: value.id } });
      const { specialities, timings, email } = value;

      if (!email || email === user?.email) return true;
      if (await prisma.user.findUnique({ where: { email } })) return false;
      if (value.roles !== 'doctor') return true;

      if (!specialities || !specialities.length) return false;
      if (!timings || !timings.length) return false;

      return true;
    })
    .transform(async v => {
      const user = await prisma.user.findUniqueOrThrow({ where: { id: v.id } });
      const isBioUrl = z.url().safeParse(v.bio).success;

      if (v.specialities?.length)
        await prisma.user.update({
          data: { specialities: { set: [] } },
          where: { id: user.id }
        });

      if (v.timings?.length)
        await prisma.user.update({
          data: { timings: { deleteMany: {} } },
          where: { id: user.id }
        });

      const cover = await replace({ replaceWith: v.cover, url: user.cover });
      const image = await replace({ replaceWith: v.image, url: user.image });
      const roles = { set: { name: v.roles } };

      if (!isBioUrl) v.bio = await write({ replaceWith: v.bio, url: user.bio });
      if (v.email && v.email !== user.email) v.emailVerified = null;
      if (v.email && v.email === user.email) v.email = undefined;

      if (v.password) v.password = bcrypt.hashSync(v.password, 10);
      if (!v.password) v.password = undefined;

      if (v.roles === 'user')
        return {
          ...v,
          specialities: undefined,
          timings: undefined,
          cover,
          image,
          roles
        };

      const specialities = { set: v.specialities!.map(s => ({ id: s })) };
      const timings = { create: withoutDuplicates(v.timings!) };

      return { ...v, specialities, timings, image, cover, roles };
    });
}

function update() {
  return userModel.user
    .partial()
    .extend({
      timings: userModel.timeSlot
        .pick({ duration: true, time: true, day: true, id: true })
        .array()
        .min(1)
        .nullish(),
      image: z.string().toLowerCase().trim().or(z.file()).nullish(),
      cover: z.string().toLowerCase().trim().or(z.file()).nullish(),
      roles: z.enum(['user', 'doctor']).default('user'),
      specialities: z.uuid().array().min(1).nullish(),
      id: z.uuid()
    })
    .superRefine((value, ctx) => {
      if (value.roles === 'user') return;

      if (!value.specialities?.length)
        ctx.addIssue({
          message: 'Select at least one speciality.',
          path: ['specialities'],
          code: 'custom'
        });

      if (!value.timings?.length)
        ctx.addIssue({
          message: 'Add at least one time slot.',
          path: ['timings'],
          code: 'custom'
        });

      if (!value.experience)
        ctx.addIssue({
          message: 'Experience is required.',
          path: ['experience'],
          code: 'custom'
        });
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

function $signup() {
  return signup().transform(v => {
    v.password = bcrypt.hashSync(v.password!, 10);
    return { ...v, roles: { connect: { name: 'user' } } };
  });
}

async function clean(user: User) {
  return Promise.all([user.cover, user.image, user.bio].map(remove));
}

function signup() {
  return userModel.user.pick({ password: true, email: true, name: true });
}

export const userPayload = toFactoryResults({
  $removeMany,
  $signup,
  $update,
  $remove,
  signup,
  update
});

export type UserPayload = ModelType<typeof userPayload>;
