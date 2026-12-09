'use client';

import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import z from 'zod';

import {
  CardDescription,
  CardContent,
  CardAction,
  CardFooter,
  CardHeader,
  CardTitle,
  Card
} from '@/components/ui/card';
import {
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signupSchema } from '@/lib/schemas';
import { ROUTES } from '@/lib/constants';
import { signup } from '@/actions/auth';
import { getDate } from '@/lib/utils';

export default function Component() {
  const [pending, setPending] = useState(false);

  const form = useForm({
    defaultValues: { password: String(), email: String(), name: String() },
    resolver: zodResolver(signupSchema)
  });

  async function handleSubmit(data: z.infer<typeof signupSchema>) {
    setPending(true);
    const result = await signup(data);

    if (result?.success)
      toast(result.message, {
        description: <span className='text-foreground'>{getDate()}</span>,
        position: 'top-center'
      });

    if (!result?.success && result?.message)
      toast(<h2 className='text-destructive'>{result?.message}</h2>, {
        description: <p className='text-destructive'>{getDate()}</p>,
        position: 'top-center'
      });

    setPending(false);
  }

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
              <Link href={ROUTES.LOGIN}>Login</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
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
            className='cursor-pointer'
            disabled={pending}
            form='signup-form'
            type='submit'>
            {pending ? 'Signing up...' : 'Signup'}
          </Button>
          <Button
            onClick={() => signIn('github')}
            className='cursor-pointer'
            variant='outline'>
            <FontAwesomeIcon icon={faGithub} size='5x' />
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
