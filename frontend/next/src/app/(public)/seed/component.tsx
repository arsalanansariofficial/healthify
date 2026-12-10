'use client';

import { useForm } from 'react-hook-form';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/lib/components/ui/empty';
import { Button } from '@/lib/components/ui/button';
import { seed } from '@/public/seed/page';
import { action } from '@/lib/utils';

export default function Component() {
  const form = useForm();

  const handleSubmit = form.handleSubmit(async () => {
    await action({
      loading: 'Seeding database...',
      data: undefined,
      handler: seed
    });
  });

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
            disabled={form.formState.isSubmitting}
            className='w-full cursor-pointer'
            onClick={handleSubmit}
            type='submit'>
            {form.formState.isSubmitting ? 'Seeding...' : 'Seed database'}
          </Button>
        </EmptyContent>
      </Empty>
    </section>
  );
}
