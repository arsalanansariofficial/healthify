'use server';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/public/signup/component';
import { catchErrors } from '@/lib/utils';
import { signIn } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function signup(data: Payload['signup']) {
  try {
    await prisma.user.create({ data: await payload.signup.parseAsync(data) });
    return await signIn('credentials', { redirectTo: '/dashboard', ...data });
  } catch (error) {
    return catchErrors(error);
  }
}

export default async function Page() {
  return <Component />;
}
