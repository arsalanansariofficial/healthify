'use client';

import { type User } from 'next-auth';

import { ScrollArea } from '@/lib/components/ui/scroll-area';
import Menu from '@/lib/components/menu';

export default function Sidebar({ user }: { user: User }) {
  return (
    <aside className='sticky top-[5.25em] hidden h-[calc(100vh-10em)] backdrop-blur-xs lg:block'>
      <ScrollArea className='h-full pr-8'>
        <Menu user={user} />
      </ScrollArea>
    </aside>
  );
}
