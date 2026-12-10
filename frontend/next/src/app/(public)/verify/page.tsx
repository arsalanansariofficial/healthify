'use server';

import { Suspense } from 'react';
import Link from 'next/link';

import { Button } from '@/lib/components/ui/button';
import { verifyToken } from '@/lib/actions';
import { cn } from '@/lib/utils';

export default async function Page(props: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await props.searchParams;

  if (!token)
    return (
      <section className='space-y-4 text-center'>
        <p className='text-destructive font-semibold'>
          Missing verification token!
        </p>
        <Button>
          <Link href={'/'}>Home</Link>
        </Button>
      </section>
    );

  return <Verify token={token} />;
}

async function Verify(props: { token: string }) {
  const { message, success } = await verifyToken(props.token);

  return (
    <Suspense
      fallback={
        <section className='space-y-4 text-center'>
          <p className='text-destructive animate-pulse font-semibold'>
            Verifying...
          </p>
        </section>
      }>
      <section className='space-y-4 text-center'>
        <p className={cn('font-semibold', { 'text-destructive': !success })}>
          {message}
        </p>
        <Button>
          <Link href={success ? '/login' : '/'}>
            {success ? 'Login' : 'Home'}
          </Link>
        </Button>
      </section>
    </Suspense>
  );
}
