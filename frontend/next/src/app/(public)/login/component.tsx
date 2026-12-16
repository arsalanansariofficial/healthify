'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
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
import { login } from '@/public/login/page';
import { payload } from '@/lib/payload';

export default function Component() {
  const form = useForm({
    defaultValues: { password: String(), email: String() },
    resolver: zodResolver(payload.login)
  });

  const handleSubmit = form.handleSubmit(async data => {
    const request = login({ data }).then(response => {
      if (typeof response === 'string') return response;
      throw new Error(response.message);
    });

    toast.promise(request, {
      success: message => message,
      loading: 'Logging in...'
    });

    return request.catch(error => {
      if (error.message !== 'NEXT_REDIRECT') toast.error(error.message);
    });
  });

  return (
    <section>
      <Card className='min-w-sm'>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
          <CardAction>
            <Button variant='link'>
              <Link href='/signup'>Signup</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={handleSubmit} className='space-y-2' id='login-form'>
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
                    <FormLabel className='flex items-center justify-between'>
                      <span>Password</span>
                      <Link className='text-primary font-normal' href='/forget'>
                        Forget Password?
                      </Link>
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
        <CardFooter className='grid gap-2'>
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='login-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Logging in...' : 'Login'}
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
