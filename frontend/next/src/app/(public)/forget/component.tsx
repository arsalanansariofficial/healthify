'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/lib/components/ui/empty';
import {
  FormMessage,
  FormControl,
  FormField,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import { forgetPassword } from '@/public/forget/page';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component() {
  const form = useForm({
    resolver: zodResolver(payload.email),
    defaultValues: { email: String() }
  });

  const handleSubmit = form.handleSubmit(
    async data =>
      await action({
        loading: 'Sending email...',
        handler: forgetPassword,
        data
      })
  );

  return (
    <section>
      <Empty className='min-w-sm'>
        <EmptyHeader>
          <EmptyTitle>Reset your password</EmptyTitle>
          <EmptyDescription>
            Enter your email below to reset your password
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Form {...form}>
            <form onSubmit={handleSubmit} className='space-y-2' id='reset-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='your.name@domain.com'
                        type='email'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='email'
              />
              <Button
                disabled={form.formState.isSubmitting}
                className='cursor-pointer'
                form='reset-form'
                type='submit'>
                {form.formState.isSubmitting ? 'Sending...' : 'Send token'}
              </Button>
            </form>
          </Form>
        </EmptyContent>
      </Empty>
    </section>
  );
}
