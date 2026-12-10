'use client';

import { AppointmentStatus, Prisma } from '@prisma/client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWatch, useForm } from 'react-hook-form';
import { capitalize } from 'moderndash';
import { isBefore } from 'date-fns';
import { useState } from 'react';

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
  hasFormChanged,
  hasPermission,
  formatTime,
  getDate,
  hasRole,
  action
} from '@/lib/utils';
import { updateAppointment } from '@/private/appointments/[slug]/page';
import TableUpload from '@/lib/components/table-upload';
import { Textarea } from '@/lib/components/ui/textarea';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import Footer from '@/lib/components/footer';
import { payload } from '@/lib/payload';

export default function Component(props: {
  appointment: Prisma.AppointmentGetPayload<{
    include: { timeSlot: true; reports: true; patient: true; doctor: true };
  }>;
  user: Prisma.UserGetPayload<{
    include: { roles: { include: { permissions: true } } };
  }>;
}) {
  const [isUploading, setIsUploading] = useState(false);

  const { appointment, user } = props;
  const isAdmin = hasRole({ roles: user.roles, name: 'admin' });

  const defaultValues = {
    notes: capitalize(appointment.notes || String()),
    reports: appointment.reports.map(r => r.url),
    timeSlotId: appointment.timeSlot.id,
    patientId: appointment.patient.id,
    doctorId: appointment.doctor.id,
    status: appointment.status,
    email: appointment.email,
    phone: appointment.phone,
    city: appointment.city,
    date: appointment.date,
    name: appointment.name
  };

  const form = useForm({
    resolver: zodResolver(payload.appointmentSummary),
    defaultValues
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data =>
        await updateAppointment({ id: appointment.id, data }),
      loading: 'Updating...',
      data
    });
  });

  const isChanged = hasFormChanged(
    defaultValues,
    useWatch({ control: form.control })
  );

  const canUpdate =
    hasPermission({ name: 'update:appointment', roles: user.roles }) &&
    isBefore(appointment.date, new Date()) &&
    appointment.status !== 'done';

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Appointment Summary</CardTitle>
          {isAdmin && (
            <CardDescription>
              You can update appointment details here, click save when
              you&apos;re done.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              className='space-y-4 lg:grid lg:grid-cols-2 lg:gap-4'
              onSubmit={handleSubmit}
              id='appointment-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Doctor</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={appointment.doctor.name || String()}
                        placeholder='Gwen Tennyson'
                        className='capitalize'
                        type='text'
                        disabled
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='doctorId'
              />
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
                        disabled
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
                        disabled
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
                        disabled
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
                        disabled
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
                      <Input
                        {...field}
                        value={getDate(field.value, false, false)}
                        placeholder='January 01, 2025'
                        disabled
                      />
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
                      <Input
                        {...field}
                        value={formatTime(appointment.timeSlot.time)}
                        placeholder='10:00 AM'
                        disabled
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='timeSlotId'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <FormControl>
                      <Select
                        disabled={!isAdmin || field.value === 'done'}
                        onValueChange={field.onChange}
                        defaultValue={field.value}>
                        <SelectTrigger className='w-full capitalize [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
                          <SelectValue placeholder='Select a value' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem
                            value={AppointmentStatus.pending}
                            className='capitalize'>
                            {AppointmentStatus.pending}
                          </SelectItem>
                          <SelectItem
                            value={AppointmentStatus.confirmed}
                            className='capitalize'>
                            {AppointmentStatus.confirmed}
                          </SelectItem>
                          <SelectItem
                            value={AppointmentStatus.cancelled}
                            className='capitalize'>
                            {AppointmentStatus.cancelled}
                          </SelectItem>
                          <SelectItem
                            value={AppointmentStatus.done}
                            className='capitalize'>
                            {AppointmentStatus.done}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='status'
              />
              <FormField
                render={({ field }) => (
                  <FormItem className='lg:col-span-2'>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder='Any prior medical history or symptoms...'
                        disabled={!canUpdate}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='notes'
              />
              <FormField
                render={({ field }) => (
                  <FormItem className='overflow-x-auto lg:col-span-2'>
                    <FormLabel>Reports</FormLabel>
                    <FormControl>
                      <TableUpload
                        canDelete={isAdmin && appointment.status !== 'done'}
                        files={appointment.reports.map(r => r.url)}
                        onUploadProgress={setIsUploading}
                        onFilesChange={field.onChange}
                        accept={'application/pdf'}
                        canUpload={canUpdate}
                        simulateUpload
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='reports'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button
            disabled={
              form.formState.isSubmitting ||
              !isChanged ||
              !canUpdate ||
              isUploading
            }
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
