'use server';

import { env } from 'process';

import { generateToken, sendEmail } from '@/lib/actions';
import { emailSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';

import Component from './component';

export async function forgetPassword({ email }: Model['emailSchema']) {
  const result = emailSchema.safeParse({ email });
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) return { message: 'Email not found.', success: false, email };

    const token = await generateToken(user.id);

    const emailSent = await sendEmail(
      email,
      'Reset Your Password',
      `<p>Click <a href="${env.BASE_URL}/create-password?token=${token.id}">here</a> to reset your password`
    );

    if (!emailSent) return { message: 'Email does not exist.', success: false };
    return {
      message: 'Verify your email to reset password.',
      success: true,
      email
    };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default function Page() {
  return <Component />;
}
