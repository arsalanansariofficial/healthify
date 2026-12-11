'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { TimeSlot, User, Day } from '@prisma/client';
import { isBefore, isAfter, format } from 'date-fns';
import { useWatch, useForm } from 'react-hook-form';
import { User as AuthUser } from 'next-auth';
import { CalendarIcon } from 'lucide-react';

import {
  CardDescription,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Card
} from '~/components/ui/card';
import {
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '~/components/ui/form';
import {
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
  Select
} from '~/components/ui/select';
import {
  PopoverContent,
  PopoverTrigger,
  Popover
} from '~/components/ui/popover';
import { Calendar } from '~/components/ui/calendar';
import { Textarea } from '~/components/ui/textarea';
import { appointmentSchema } from '~/lib/schemas';
import { formatTime, getDate } from '~/lib/utils';
import handler from '~/components/display-toast';
import { Button } from '~/components/ui/button';
import useHookForm from '~/hooks/use-hook-form';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import Footer from '~/components/footer';
import { env } from '~/lib/config';

import { getAppointment } from './page';

export default function Component({
  doctor,
  user
}: {
  doctor: { timings: TimeSlot[] } & User;
  user: AuthUser;
}) {
  const { handleSubmit, pending } = useHookForm(
    handler,
    getAppointment.bind(null, doctor.id) as (
      data: unknown
    ) => Promise<{ success: boolean; message: string }>
  );

  const form = useForm({
    defaultValues: {
      doctor: doctor.name as string,
      email: user.email || String(),
      phone: user.phone || String(),
      city: user.city || String(),
      name: user.name || String(),
      notes: String(),
      time: String()
    },
    resolver: zodResolver(appointmentSchema)
  });

  const formState = useWatch({ control: form.control });
  const selectedSlot = doctor.timings.find(t => t.id === formState.time);

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Get Appointment</CardTitle>
          <CardDescription>
            Enter the details below to book an appointment with the doctor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-2'
              id='appointment-form'>
              <div className='space-y-2'>
                <Label htmlFor='doctor-name'>Doctor</Label>
                <Input
                  value={doctor.name as string}
                  placeholder='Gwen Tennyson'
                  className='capitalize'
                  name='doctor-name'
                  type='text'
                  readOnly
                />
              </div>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Gwen Tennyson'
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
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='+919876543210'
                        type='tel'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='phone'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder='Moradabad'
                        className='capitalize'
                        type='text'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='city'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            className='data-[empty=true]:text-muted-foreground flex justify-between text-left font-normal'
                            data-empty={!field.value}
                            variant='outline'>
                            {field.value &&
                              getDate(field.value.toString(), false, false)}
                            {!field.value && <span>Pick a date</span>}
                            <CalendarIcon />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0'>
                          <Calendar
                            disabled={date => {
                              const weekDay = format(
                                date,
                                'EEEE'
                              ).toLowerCase() as Day;
                              const selectedDay = selectedSlot?.day;

                              const maxOffset = isAfter(
                                date,
                                env.MAX_THRESHOLD
                              );
                              const minOffset = isBefore(date, new Date());

                              if (selectedDay)
                                return (
                                  weekDay !== selectedDay ||
                                  minOffset ||
                                  maxOffset
                                );

                              return (
                                !doctor.timings
                                  .map(t => t.day)
                                  .includes(weekDay) ||
                                minOffset ||
                                maxOffset ||
                                !selectedDay
                              );
                            }}
                            onSelect={field.onChange}
                            selected={field.value}
                            mode='single'
                          />
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='date'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange}>
                        <SelectTrigger className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
                          <SelectValue placeholder='Select a time' />
                        </SelectTrigger>
                        <SelectContent>
                          {doctor.timings.map(time => (
                            <SelectItem
                              className='capitalize'
                              value={time.id}
                              key={time.id}>
                              {formatTime(time.time)} <i>{time.day}</i>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='time'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        className='capitalize'
                        {...{ ...field, value: field.value as string }}
                        placeholder='Any prior medical history or symptoms...'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='notes'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button form='appointment-form' disabled={pending} type='submit'>
            {pending ? 'Saving...' : 'Save'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
