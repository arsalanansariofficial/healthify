'use client';

import Info from '@/lib/components/info';

export default function Page() {
  return (
    <main className='grid min-h-screen place-items-center'>
      <section className='space-y-4 text-center'>
        <Info
          message="The page you're looking for doesn't exist. Try searching for
          what you need below."
          title='404 - Not Found'
        />
      </section>
    </main>
  );
}
