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
} from '@/lib/components/ui/card';
import Component from '@/public/create-password/component';
import { Button } from '@/lib/components/ui/button';
import { type Payload } from '@/lib/payload';
import { verifyToken } from '@/lib/actions';
import { catchErrors } from '@/lib/utils';
import { signIn } from '@/lib/auth';
import prisma from '@/lib/prisma';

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

export async function updatePassword(data: Payload['login']) {
  try {
    await prisma.user.update({
      data: { password: bcrypt.hashSync(data.password, 10) },
      where: { email: data.email }
    });

    return await signIn('credentials', { redirectTo: '/dashboard', data });
  } catch (error) {
    return catchErrors(error);
  }
}

function ErrorCard(props: { message: string }) {
  return (
    <Card className='min-w-sm'>
      <CardHeader>
        <CardTitle>{props.message}</CardTitle>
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
      {success ? <Component email={email} /> : <ErrorCard message={message} />}
    </section>
  );
}
