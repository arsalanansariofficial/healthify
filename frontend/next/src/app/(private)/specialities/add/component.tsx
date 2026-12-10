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
import { addSpeciality } from '@/private/specialities/add/page';
import { Button } from '@/lib/components/ui/button';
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
    await action({ handler: addSpeciality, loading: 'Adding...', data });
  });

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Add Speciality</CardTitle>
          <CardDescription>
            Add new speciality here. Click save when you&apos;re done.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={handleSubmit}
              className='space-y-2'
              id='speciality-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Physician'
                        className='capitalize'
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
            form='speciality-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
