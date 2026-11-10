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
} from '@/components/ui/card';
import {
  FormMessage,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/components/ui/form';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { Input } from '@/components/ui/input';
import { roleSchema } from '@/lib/schemas';
import { addRole } from '@/actions/role';
import Footer from '@/components/footer';

export default function Component() {
  const { handleSubmit, pending } = useHookForm(handler, addRole);

  const form = useForm({
    defaultValues: { name: String() },
    resolver: zodResolver(roleSchema)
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
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-2'
              id='role-form'>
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
            className='cursor-pointer'
            disabled={pending}
            form='role-form'
            type='submit'>
            {pending ? 'Adding role...' : 'Add role'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
