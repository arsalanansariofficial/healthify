'use client';

import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

import {
  CardDescription,
  CardContent,
  CardAction,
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
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import { signup } from '@/public/signup/page';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component() {
  const form = useForm({
    defaultValues: { password: String(), email: String(), name: String() },
    resolver: zodResolver(payload.signup)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data => await signup({ data }),
      loading: 'Creating your account.',
      data
    });
  });

  return (
    <section>
      <Card className='min-w-sm'>
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>
            Enter your details below to create your account
          </CardDescription>
          <CardAction>
            <Button variant='link'>
              <Link href={'/login'}>Login</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={handleSubmit}
              className='space-y-2'
              id='signup-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Gwen Tennyson'
                        type='text'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='name'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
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
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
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
        <CardFooter className='grid gap-2'>
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='signup-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Signing up...' : 'Signup'}
          </Button>
          <Button
            onClick={() => signIn('github', { redirectTo: '/dashboard' })}
            className='cursor-pointer'
            variant='outline'>
            <FontAwesomeIcon icon={faGithub} size='5x' />
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
