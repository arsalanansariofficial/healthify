'use server';

import { generateToken, sendEmail } from '@/lib/actions';
import { emailSchema, type Model } from '@/lib/payload';
import Component from '@/public/forget/component';
import { ApiError } from '@/lib/utils';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export async function forgetPassword({ email }: Model['emailSchema']) {
  const result = emailSchema.safeParse({ email });
  if (!result.success) throw new ApiError({ message: 'Invalid inputs.' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError({ message: 'Email not found.' });

  const token = await generateToken(user.id);
  const href = `${env.BASE_URL}/create-password?token=${token.id}`;

  const emailSent = await sendEmail({
    body: `<p>Click <a href='${href}'>here</a> to reset your password</p>`,
    subject: 'Reset Your Password',
    to: email
  });

  if (!emailSent) throw new ApiError({ message: 'Email does not exist.' });
  return 'Verify your email to reset password.';
}

export default async function Page() {
  return <Component />;
}
