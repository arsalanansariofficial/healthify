'use server';

import { generateToken, sendEmail } from '@/lib/actions';
import { type Payload, payload } from '@/lib/payload';
import Component from '@/public/forget/component';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export async function forgetPassword(params: Payload['email']) {
  const result = payload.email.safeParse({ email: params.email });
  if (!result.success) return { message: 'Invalid inputs' };
  const { email } = result.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { message: 'Email not found.' };

  const token = await generateToken(user.id);
  const href = `${env.BASE_URL}/create-password?token=${token.id}`;

  const emailSent = await sendEmail({
    body: `<p>Click <a href='${href}'>here</a> to reset your password</p>`,
    subject: 'Reset Your Password',
    to: email
  });

  if (!emailSent) return { message: 'Email does not exist.' };
  return 'Verify your email to reset password.';
}

export default async function Page() {
  return <Component />;
}
