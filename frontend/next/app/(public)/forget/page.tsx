'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyTitle,
  Empty
} from '@/components/ui/empty';
import {
  FormMessage,
  FormControl,
  FormField,
  FormItem,
  Form
} from '@/components/ui/form';
import handler from '@/components/display-toast';
import { forgetPassword } from '@/actions/user';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { Input } from '@/components/ui/input';
import { emailSchema } from '@/lib/schemas';

export default function Page() {
  const { handleSubmit, pending } = useHookForm(handler, forgetPassword);

  const form = useForm({
    defaultValues: { email: String() },
    resolver: zodResolver(emailSchema)
  });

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
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-2'
              id='reset-form'>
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
                className='cursor-pointer'
                disabled={pending}
                form='reset-form'
                type='submit'>
                {pending ? 'Sending...' : 'Send token'}
              </Button>
            </form>
          </Form>
        </EmptyContent>
      </Empty>
    </section>
  );
}
