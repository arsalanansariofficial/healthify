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
import { addPermission } from '@/private/permissions/add/page';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import { permissionSchema } from '@/lib/payload';
import Footer from '@/lib/components/footer';
import action from '@/lib/utils';

export default function Component() {
  const form = useForm({
    resolver: zodResolver(permissionSchema),
    defaultValues: { name: String() }
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      loading: 'Adding permission...',
      handler: addPermission,
      data
    });
  });

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Add permission</CardTitle>
          <CardDescription>
            Enter a name for a permission that you want to add
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={handleSubmit}
              className='space-y-2'
              id='permission-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='VIEW:DASHBOARD'
                        type='text'
                      />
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
            form='permission-form'
            type='submit'>
            {form.formState.isSubmitting
              ? 'Adding permission...'
              : 'Add permission'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
