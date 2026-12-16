'use server';

import { writeFile, readFile, unlink, access, mkdir } from 'fs/promises';
import { addMilliseconds, isBefore } from 'date-fns';
import { AuthError } from 'next-auth';
import nodemailer from 'nodemailer';
import path from 'path';

import type { Payload } from '@/lib/payload';

import { signIn } from '@/lib/auth';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export async function verifyToken(id: string) {
  const result = await prisma.$transaction(async transaction => {
    const token = await transaction.token.findUnique({ where: { id } });
    if (!token) return;

    const hasExpired = isBefore(token.expires, new Date());
    if (hasExpired) return;

    const user = await transaction.user.findUnique({
      where: { id: token.userId }
    });

    if (!user) return;

    await transaction.user.update({
      data: { emailVerified: new Date() },
      where: { id: user.id }
    });

    await transaction.token.delete({ where: { id: token.id } });
    return { hasExpired, token, user };
  });

  if (!result?.token) return { message: 'Auth token not found.' };
  if (result?.hasExpired) return { message: 'Token expired.' };
  if (!result?.user) return { message: 'Email not found.' };

  return {
    message: 'Email verified.',
    email: result.user.email,
    success: true
  };
}
export async function loginWithCredentials(params: {
  data: Payload['login'];
  redirectTo?: string;
}) {
  const user = await prisma.user.findUnique({
    where: { email: params.data.email }
  });

  if (!user) return { message: 'Email not found.' };

  if (!user.emailVerified) {
    await sendEmail({
      body: `<p>Click <a href='${env.BASE_URL}/verify?token=${(await generateToken(user.id)).id}'>here</a> to verify your email.</p>`,
      subject: 'Verify your account.',
      to: params.data.email
    });

    return 'Please confirm your email to login.';
  }

  const error = await signIn('credentials', {
    ...params.data,
    redirectTo: params.redirectTo || '/dashboard'
  }).catch(error => {
    if (error instanceof AuthError && error.type === 'CredentialsSignin')
      return { message: 'Invalid credentials.' };
    throw error;
  });

  return error || 'Login successful.';
}

export async function generateToken(userId: string) {
  return await prisma.$transaction(async transaction => {
    const expires = addMilliseconds(new Date(), env.SESSION_EXPIRES_AT * 1000);
    const token = await transaction.token.findUnique({ where: { userId } });
    if (token) await transaction.token.delete({ where: { userId } });

    return await transaction.token.create({ data: { expires, userId } });
  });
}

export async function getImageUrl(params: {
  image?: string | null;
  hasOAuth: boolean;
}) {
  const { image } = params;

  try {
    if (image) {
      await readFile(path.join(env.UPLOAD_DIR, image));
      return `${env.BASE_URL}/api/upload/${image}`;
    }
  } catch {
    return image;
  }

  return `${env.RESOURCE_URL}/resources/images/posts/about-me.jpeg`;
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

export async function clean(file?: string | null) {
  const slug = file?.split('/').pop();
  if (!slug) return undefined;
  return access(path.join(env.UPLOAD_DIR, slug)).then(() => removeFile(slug));
}

export async function removeFile(slug: string) {
  await unlink(path.join(env.UPLOAD_DIR, slug));
}
