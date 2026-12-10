'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  CardDescription,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Card
} from '@/lib/components/ui/card';
import {
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import { updatePassword } from '@/public/create-password/page';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component(props: { email: string }) {
  const form = useForm({
    defaultValues: { password: String(), email: props.email },
    resolver: zodResolver(payload.login)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      loading: 'Saving password...',
      handler: updatePassword,
      data
    });
  });

  return (
    <section>
      <Card className='min-w-sm'>
        <CardHeader>
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            Enter a new password below to reset your account&apos;s password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={handleSubmit} className='space-y-2' id='reset-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center justify-between'>
                      <span>Password</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Secret@123'
                        type='password'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='password'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button
            disabled={form.formState.isSubmitting}
            className='w-full cursor-pointer'
            form='reset-form'
            type='submit'>
            {form.formState.isSubmitting
              ? 'Updating password...'
              : 'Reset password'}
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
