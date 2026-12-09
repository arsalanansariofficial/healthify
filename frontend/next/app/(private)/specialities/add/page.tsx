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
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/components/ui/form';
import { addSpeciality } from '@/actions/speciality';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { Input } from '@/components/ui/input';
import { nameSchema } from '@/lib/schemas';
import Footer from '@/components/footer';

export default function Page() {
  const { handleSubmit, pending } = useHookForm(handler, addSpeciality);

  const form = useForm({
    defaultValues: { name: String() },
    resolver: zodResolver(nameSchema)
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
              onSubmit={form.handleSubmit(handleSubmit)}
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
          <Button form='speciality-form' disabled={pending} type='submit'>
            {pending ? 'Saving...' : 'Save'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
