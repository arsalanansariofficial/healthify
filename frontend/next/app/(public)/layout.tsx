import { redirect } from 'next/navigation';

import { Toaster } from '@/components/ui/sonner';
import { auth } from '@/auth';

export default async function Layout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (session && session.expires && session.user) redirect('/dashboard');

  return (
    <>
      <main className='grid min-h-screen place-items-center px-8 py-4'>
        {children}
      </main>
      <Toaster />
    </>
  );
}
