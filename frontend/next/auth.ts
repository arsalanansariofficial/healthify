import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import NextAuth, { NextAuthConfig } from 'next-auth';
import { Permission, Role } from '@prisma/client';
import GitHub from 'next-auth/providers/github';
import bcrypt from 'bcrypt-mini';

import { O_AUTH, ROUTES, DATES, ROLES } from '@/lib/constants';
import prisma from '@/lib/prisma';

declare module 'next-auth' {
  interface User {
    permissions?: Permission[];
    cover?: string | null;
    phone?: string | null;
    city?: string | null;
    hasOAuth?: boolean;
    roles?: Role[];
  }
}

export const authConfig = {
  providers: [
    GitHub({
      clientSecret: O_AUTH.GITHUB.GITHUB_CLIENT_SECRET as string,
      clientId: O_AUTH.GITHUB.GITHUB_CLIENT_ID as string
    }),
    Credentials({
      async authorize(credentials) {
        const { password, email } = credentials as {
          password: string;
          email: string;
        };

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !user.password) return null;
        if (!bcrypt.compareSync(password, user.password)) return null;

        return user;
      }
    })
  ],
  trustHost: true
} satisfies NextAuthConfig;

export const { unstable_update, handlers, signOut, signIn, auth } = NextAuth({
  ...authConfig,
  callbacks: {
    async jwt({ account, session, trigger, token, user }) {
      if (user) {
        let { permissions, roles } = user;

        const $user = await prisma.user.findUnique({
          include: { roles: { include: { permissions: true } } },
          where: { id: user.id }
        });

        if (!roles || !permissions) {
          roles = $user?.roles;
          permissions = $user?.roles.flatMap(r => r.permissions);
        }

        token.id = user.id;
        token.roles = roles;
        token.city = user.city;
        token.phone = user.phone;
        token.image = user.image;
        token.cover = user.cover;
        token.hasOAuth = user.hasOAuth;
        token.permissions = permissions;

        if (account?.provider !== 'credentials') {
          const dbUser = await prisma.user.findUnique({
            select: { hasOAuth: true },
            where: { id: user.id }
          });

          token.hasOAuth = dbUser?.hasOAuth ?? false;
        }
      }

      if (trigger === 'update' && session.user) {
        token.id = session.user.id;
        token.city = session.user.city;
        token.roles = session.user.roles;
        token.phone = session.user.phone;
        token.image = session.user.image;
        token.cover = session.user.cover;
        token.hasOAuth = session.user.hasOAuth;
        token.permissions = session.user.permissions;
      }

      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.roles = token.roles as Role[];
      session.user.image = token.image as string;
      session.user.cover = token.cover as string;
      session.user.city = token.city as undefined | string;
      session.user.phone = token.phone as undefined | string;
      session.user.permissions = token.permissions as Permission[];
      session.user.hasOAuth = token.hasOAuth as undefined | boolean;
      return session;
    },
    async signIn({ account, user }) {
      if (account?.provider !== 'credentials') return true;

      const existingUser = await prisma.user.findUnique({
        where: { id: user.id }
      });

      return Boolean(existingUser?.emailVerified);
    }
  },
  events: {
    async linkAccount({ user }) {
      prisma.user.update({
        data: {
          roles: {
            connectOrCreate: {
              create: { name: ROLES.USER as string },
              where: { name: ROLES.USER as string }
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
  session: { maxAge: DATES.EXPIRES_AT as number, strategy: 'jwt' },
  pages: { error: ROUTES.AUTH_ERROR, signIn: ROUTES.LOGIN },
  adapter: PrismaAdapter(prisma)
});
