'use client';

import { ENVIRONMENT } from '@/lib/constants';
import Info from '@/components/info';

export default function Page({
  error
}: {
  error: { digest?: string } & Error;
  reset: () => void;
}) {
  return (
    <main className='grid min-h-screen place-items-center'>
      <section className='space-y-4 text-center'>
        <Info
          message={
            ENVIRONMENT.IS_PRODUCTION
              ? 'There is some error while processing your request, please try again after some time!'
              : error.message
          }
          title='500 - Internal Server Error'
        />
      </section>
    </main>
  );
}
