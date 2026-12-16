import { clean } from '@/lib/actions';
import prisma from '@/lib/prisma';

export const $prisma = prisma.$extends({
  query: {
    user: {
      deleteMany: ({ query, args }) =>
        prisma.user
          .findMany({ where: args.where })
          .then(users =>
            Promise.all(
              users
                .flatMap(user => [user.cover, user.image, user.bio])
                .map(clean)
            )
          )
          .then(() => query(args))
          .catch(() => query(args)),
      delete: ({ query, args }) =>
        query(args)
          .then(user =>
            Promise.all([user.cover, user.image, user.bio].map(clean))
          )
          .catch(() => undefined)
    }
  }
});
