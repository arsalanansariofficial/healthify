'use client';

import type { Prisma, User, Day } from '@prisma/client';

import { zodResolver } from '@hookform/resolvers/zod';
import { isBefore, isAfter, format } from 'date-fns';
import { useWatch, useForm } from 'react-hook-form';
import { CalendarIcon } from 'lucide-react';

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
import {
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
  Select
} from '@/lib/components/ui/select';
import {
  PopoverContent,
  PopoverTrigger,
  Popover
} from '@/lib/components/ui/popover';
import { getAppointment } from '@/private/doctors/appointments/[slug]/page';
import action, { formatTime, getDate } from '@/lib/utils';
import { Calendar } from '@/lib/components/ui/calendar';
import { Textarea } from '@/lib/components/ui/textarea';
import { Button } from '@/lib/components/ui/button';
import { appointmentSchema } from '@/lib/payload';
import { Input } from '@/lib/components/ui/input';
import { Label } from '@/lib/components/ui/label';
import Footer from '@/lib/components/footer';
import { env } from '@/lib/config';

export default function Component(props: {
  doctor: Prisma.UserGetPayload<{ include: { timings: true } }>;
  user: User;
}) {
  const { doctor, user } = props;

  const form = useForm({
    defaultValues: {
      email: user.email || String(),
      phone: user.phone || String(),
      city: user.city || String(),
      name: user.name || String(),
      doctor: doctor.name!,
      notes: String(),
      time: String()
    },
    resolver: zodResolver(appointmentSchema)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data =>
        await getAppointment({ doctorId: doctor.id, data }),
      loading: 'Getting appointment...',
      data
    });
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
              onSubmit={handleSubmit}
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
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='appointment-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
