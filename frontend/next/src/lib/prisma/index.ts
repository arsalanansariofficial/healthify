import { PrismaClient } from '@prisma/client';
import { access, unlink } from 'fs/promises';
import path from 'path';
import z from 'zod';

import { env } from '@/lib/config';

const file = z
  .string()
  .trim()
  .transform(async value => {
    const fileName = value.split('/').pop();
    return fileName
      ? await access(path.join(env.UPLOAD_DIR, fileName))
          .then(() => fileName)
          .catch(() => value)
      : value;
  })
  .nullish();

const $prisma = new PrismaClient().$extends({
  query: {
    user: {
      delete: async ({ query, args }) => {
        const user = await query(args);
        const cover = await file.parseAsync(user.cover);
        const image = await file.parseAsync(user.image);
        const bio = await file.parseAsync(user.bio);

        if (cover)
          await unlink(path.join(env.UPLOAD_DIR, cover)).catch(() => undefined);

        if (image)
          await unlink(path.join(env.UPLOAD_DIR, image)).catch(() => undefined);

        if (bio)
          await unlink(path.join(env.UPLOAD_DIR, bio)).catch(() => undefined);

        return user;
      }
    }
  }
});

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || $prisma;

if (env.NODE_ENV === 'development') globalForPrisma.prisma = prisma;
export default prisma;
