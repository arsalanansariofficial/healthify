/* eslint-disable perfectionist/sort-objects */
import type { Prisma } from '@prisma/client';

import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import NextAuth, { AuthError } from 'next-auth';
import GitHub from 'next-auth/providers/github';
import { redirect } from 'next/navigation';
import bcrypt from 'bcrypt-mini';

import type { Payload } from '@/lib/payload';

import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

import { generateToken, sendEmail } from '../actions';

export type User = Prisma.UserGetPayload<{
  include: { roles: { include: { permissions: true } } };
}>;

type AuthUser = User;

declare module 'next-auth' {
  interface User extends AuthUser {}
}

export const {
  unstable_update: update,
  handlers,
  signOut,
  signIn,
  auth
} = NextAuth({
  callbacks: {
    jwt: async ({ session, trigger, token, user }) => {
      if (user) {
        const $user = await prisma.user.findUnique({
          include: { roles: { include: { permissions: true } } },
          where: { id: user.id }
        });

        token = { ...token, ...$user };
      }

      if (trigger === 'update') token = { ...token, ...session.user };
      return token;
    },
    signIn: async ({ account, user: { id } }) => {
      if (account?.provider !== 'credentials') return true;
      const user = await prisma.user.findUnique({ where: { id } });
      return Boolean(user?.emailVerified);
    },
    session: ({ session, token }) => {
      const user = { ...session.user, ...token };
      return { ...session, user };
    }
  },
  providers: [
    GitHub({
      issuer: 'https://github.com/login/oauth',
      clientSecret: env.GITHUB_CLIENT_SECRET,
      clientId: env.GITHUB_CLIENT_ID
    }),
    Credentials({
      authorize: async credentials => {
        const { password, email } = credentials as Payload['login'];
        const user = await prisma.user
          .findUniqueOrThrow({
            include: { roles: { include: { permissions: true } } },
            where: { email, password: { not: null } }
          })
          .catch(() => {
            throw new AuthError('Email not found.');
          });

        if (!user.emailVerified)
          await sendEmail({
            body: `<p>Click <a href='${env.BASE_URL}/verify?token=${(await generateToken(user.id)).id}'>here</a> to verify your email.</p>`,
            subject: 'Verify your account.',
            to: user.email
          }).then(() => {
            throw new AuthError('Please confirm your email to login.');
          });

        if (!bcrypt.compareSync(password, user.password!))
          throw new AuthError('Invalid credentials.');

        return user;
      }
    })
  ],
  events: {
    linkAccount: async ({ user }) => {
      await prisma.user.update({
        data: {
          roles: {
            connectOrCreate: {
              create: { name: 'user' },
              where: { name: 'user' }
            }
          },
          emailVerified: new Date(),
          hasOAuth: true
        },
        include: { roles: true },
        where: { id: user.id }
      });
    }
  },
  logger: { error: e => !(e instanceof AuthError) && console.error(e) },
  session: { maxAge: env.SESSION_EXPIRES_AT, strategy: 'jwt' },
  pages: { error: '/auth-error', signIn: '/login' },
  adapter: PrismaAdapter(prisma),
  secret: env.NEXT_AUTH_SECRET,
  trustHost: true
});

export async function session() {
  return auth().then(session => {
    if (session?.user) return session.user;
    redirect('/login');
  });
}
