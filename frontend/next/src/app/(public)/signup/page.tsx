'use server';

import bcrypt from 'bcrypt-mini';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/public/signup/component';
import prisma from '@/lib/prisma';

export async function signup(params: {
  data: Payload['signup'];
  redirectTo?: string;
}) {
  const result = payload.signup.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs' };

  const { password, email, name } = result.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (user)
    return { message: 'Email already registered, please login to continue.' };

  await prisma.user.create({
    data: {
      roles: {
        connectOrCreate: { create: { name: 'user' }, where: { name: 'user' } }
      },
      password: bcrypt.hashSync(password, 10),
      email,
      name
    }
  });

  return loginWithCredentials({
    redirectTo: params.redirectTo,
    data: params.data
  });
}

export default async function Page() {
  return <Component />;
}
