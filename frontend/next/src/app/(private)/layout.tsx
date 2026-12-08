import { redirect } from 'next/navigation';

import { Toaster } from '@/lib/components/ui/sonner';
import Session from '@/lib/components/session';
import Sidebar from '@/lib/components/sidebar';
import Header from '@/lib/components/header';
import { auth } from '@/lib/auth';

export default async function Layout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session || !session.expires || !session.user) redirect('/login');

  return (
    <Session expires={session.expires}>
      <Header user={session.user} />
      <main className='grid min-h-screen grid-cols-1 overflow-x-auto px-8 py-4 lg:grid lg:grid-cols-[auto_1fr] lg:gap-12 lg:overflow-x-visible'>
        <Sidebar user={session.user} />
        {children}
      </main>
      <Toaster position='top-center' />
    </Session>
  );
}
