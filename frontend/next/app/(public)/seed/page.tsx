'use client';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/components/ui/empty';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { seed } from '@/actions/seed';

export default function Page() {
  const { handleSubmit, pending } = useHookForm(handler, seed);

  return (
    <section>
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Seed Database</EmptyTitle>
          <EmptyDescription>
            This will populate the database with predefined roles, permissions,
            and default users. Useful for development or resetting demo
            environments.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            className='w-full cursor-pointer'
            onClick={handleSubmit}
            disabled={pending}
            type='submit'>
            {pending ? 'Seeding...' : 'Seed database'}
          </Button>
        </EmptyContent>
      </Empty>
    </section>
  );
}
