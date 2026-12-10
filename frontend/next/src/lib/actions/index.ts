'use server';

import { writeFile, unlink, mkdir } from 'fs/promises';
import { addMilliseconds, isBefore } from 'date-fns';
import { AuthError } from 'next-auth';
import nodemailer from 'nodemailer';
import path from 'path';

import type { Payload } from '@/lib/payload';

import { ApiError } from '@/lib/utils';
import { signIn } from '@/lib/auth';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export async function verifyToken(id: string) {
  try {
    const { hasExpired, token, user } = await prisma.$transaction(
      async transaction => {
        const token = await transaction.token.findUnique({ where: { id } });
        if (!token) throw new ApiError({ message: 'Invalid inputs.' });

        const hasExpired = isBefore(token.expires, new Date());
        if (hasExpired) throw new ApiError({ message: 'Invalid inputs.' });

        const user = await transaction.user.findUnique({
          where: { id: token.userId }
        });

        if (!user) throw new ApiError({ message: 'Invalid inputs.' });

        await transaction.user.update({
          data: { emailVerified: new Date() },
          where: { id: user.id }
        });

        await transaction.token.delete({ where: { id: token.id } });
        return { hasExpired, token, user };
      }
    );

    if (!token) throw new ApiError({ message: 'Auth token not found.' });
    if (hasExpired) throw new ApiError({ message: 'Token expired.' });
    if (!user) throw new ApiError({ message: 'Email not found.' });

    return { message: 'Email verified.', email: user.email, success: true };
  } catch (e) {
    return { message: (e as Error).message };
  }
}
export async function loginWithCredentials(params: {
  data: Payload['login'];
  redirectTo?: string;
}) {
  const user = await prisma.user.findUnique({
    where: { email: params.data.email }
  });

  if (!user) throw new ApiError({ message: 'Email not found.' });

  if (!user.emailVerified) {
    await sendEmail({
      body: `<p>Click <a href='${env.BASE_URL}/verify?token=${(await generateToken(user.id)).id}'>here</a> to verify your email.</p>`,
      subject: 'Verify your account.',
      to: params.data.email
    });

    return 'Please confirm your email to login.';
  }

  try {
    await signIn('credentials', {
      redirectTo: params.redirectTo || '/dashboard',
      ...params.data
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === 'CredentialsSignin')
      throw new ApiError({ message: 'Invalid credentials.' });
    throw error;
  }

  return 'Login successful.';
}

export async function generateToken(userId: string) {
  return await prisma.$transaction(async transaction => {
    const expires = addMilliseconds(new Date(), env.SESSION_EXPIRES_AT * 1000);
    const token = await transaction.token.findUnique({ where: { userId } });
    if (token) await transaction.token.delete({ where: { userId } });

    return await transaction.token.create({ data: { expires, userId } });
  });
}
export async function sendEmail(params: {
  subject: string;
  body: string;
  to: string;
}) {
  const transporter = nodemailer.createTransport(env.SMTP_URL);
  return await transporter.sendMail({
    subject: params.subject,
    html: params.body,
    to: params.to
  });
}
export async function saveFile(file: File) {
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  await writeFile(
    path.join(env.UPLOAD_DIR, file.name),
    Buffer.from(await file.arrayBuffer())
  );
}
export async function removeFile(slug: string) {
  await unlink(path.join(env.UPLOAD_DIR, slug));
}
