'use client';

import Info from '@/lib/components/info';
import { env } from '@/lib/config';

export default function Page(props: {
  error: { digest?: string } & Error;
  reset: () => void;
}) {
  return (
    <main className='grid min-h-screen place-items-center'>
      <section className='space-y-4 text-center'>
        <Info
          message={
            env.NODE_ENV === 'production'
              ? 'There is some error while processing your request, please try again after some time!'
              : props.error.message
          }
          title={props.error.name || '500 - Internal Server Error'}
        />
      </section>
    </main>
  );
}
