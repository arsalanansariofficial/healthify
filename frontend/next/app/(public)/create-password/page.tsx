'use server';

import { Suspense } from 'react';
import bcrypt from 'bcrypt-mini';
import Link from 'next/link';

import {
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Card
} from '@/components/ui/card';
import { loginWithCredentials, verifyToken } from '@/lib/actions';
import Component from '@/app/(public)/create-password/component';
import { loginSchema, Model } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';

export default async function Page(props: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await props.searchParams;

  if (!token)
    return (
      <section>
        <ErrorCard message='Missing verification token' />
      </section>
    );

  return (
    <Suspense
      fallback={
        <section>
          <p className='text-destructive animate-pulse font-semibold'>
            Verifying...
          </p>
        </section>
      }>
      <Verify token={token} />
    </Suspense>
  );
}

export async function updatePassword(props: Model['loginSchema']) {
  const { password, email } = props;
  const result = loginSchema.safeParse({ password, email });
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.user.update({
      data: { password: bcrypt.hashSync(password, 10) },
      where: { email }
    });
  } catch (error) {
    return catchErrors(error as Error);
  }

  return await loginWithCredentials({ password, email });
}

function ErrorCard({ message }: { message: string }) {
  return (
    <Card className='min-w-sm'>
      <CardHeader>
        <CardTitle>{message}</CardTitle>
        <CardDescription>
          Place your token in the url to verify your authenticity
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className='w-full'>
          <Link href={'/'}>Home</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

async function Verify({ token }: { token: string }) {
  const { message, success, email } = await verifyToken(token);

  return (
    <section className='col-span-2 grid place-items-center place-self-center'>
      {success && <Component email={email as string} />}
      {!success && <ErrorCard message={message as string} />}
    </section>
  );
}
