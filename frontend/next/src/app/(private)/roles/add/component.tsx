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
  FormMessage,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import { Button } from '@/lib/components/ui/button';
import { addRole } from '@/private/roles/add/page';
import { Input } from '@/lib/components/ui/input';
import Footer from '@/lib/components/footer';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component() {
  const form = useForm({
    resolver: zodResolver(payload.name),
    defaultValues: { name: String() }
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data => await addRole(data),
      loading: 'Adding role...',
      data
    });
  });

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Add roles</CardTitle>
          <CardDescription>
            Enter a name for a role that you want to add
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={handleSubmit} className='space-y-2' id='role-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='USER' type='text' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='name'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='role-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Adding role...' : 'Add role'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
