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
import { loginWithCredentials, verifyToken } from '@/lib/actions';
import Component from '@/app/(public)/create-password/component';
import { type Payload, payload } from '@/lib/payload';
import { Button } from '@/lib/components/ui/button';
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

export async function updatePassword(params: Payload['login']) {
  const result = payload.login.safeParse(params);
  if (!result.success) return { message: 'Invalid inputs' };
  const { email } = result.data;

  await prisma.user.update({
    data: { password: bcrypt.hashSync(params.password, 10) },
    where: { email }
  });

  return await loginWithCredentials({ data: params });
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
