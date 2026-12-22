'use client';

import { Controller, FieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TrashIcon, PlusIcon } from 'lucide-react';
import { Prisma, Day } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { capitalize } from 'moderndash';
import { useState } from 'react';

import {
  CardDescription,
  CardContent,
  CardHeader,
  CardAction,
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
  TabsContent,
  TabsTrigger,
  TabsList,
  Tabs
} from '@/lib/components/ui/tabs';
import MultiSelect from '@/lib/components/ui/multi-select';
import AvatarUpload from '@/lib/components/avatar-upload';
import CoverUpload from '@/lib/components/cover-upload';
import { userPayload } from '@/modules/user/payload';
import { Button } from '@/lib/components/ui/button';
import { hasRole, action, url } from '@/lib/utils';
import { Input } from '@/lib/components/ui/input';
import { Label } from '@/lib/components/ui/label';
import Footer from '@/lib/components/footer';
import { updateUser } from '@/modules/user';

export default function Component(props: {
  user: Prisma.UserGetPayload<{
    include: {
      timings: { omit: { createdAt: true; updatedAt: true; userId: true } };
      roles: { include: { permissions: true } };
    };
    omit: { password: true };
  }> & {
    specialitiesWithLabel: { value: string; label: string }[];
    specialities: string[];
  };
}) {
  const isDoctor = hasRole({ roles: props.user.roles, name: 'doctor' });

  const [role, setRole] = useState(isDoctor ? 'doctor' : 'user');
  const [isUploading, setIsUploading] = useState(false);

  const router = useRouter();

  const userForm = useForm({
    defaultValues: {
      ...props.user,
      specialities: undefined,
      timings: undefined,
      roles: 'user'
    },
    resolver: zodResolver(userPayload.update)
  });

  const doctorForm = useForm({
    defaultValues: { ...props.user, roles: 'doctor' },
    resolver: zodResolver(userPayload.update)
  });

  const submitUser = userForm.handleSubmit(async data => {
    await action({ loading: 'Updating...', handler: updateUser, data }).then(
      router.refresh
    );
  });

  const submitDoctor = doctorForm.handleSubmit(data =>
    action({ loading: 'Updating...', handler: updateUser, data }).then(
      router.refresh
    )
  );

  return (
    <div className='grid h-full gap-8 lg:mx-auto lg:w-10/12'>
      <Tabs onValueChange={setRole} defaultValue={role}>
        <Card>
          <CardHeader>
            <CardTitle className='capitalize'>{props.user.name}</CardTitle>
            <CardDescription>
              Add details for your profile here. Click save when you&apos;re
              done.
            </CardDescription>
            <CardAction>
              <TabsList>
                <TabsTrigger value='user'>User</TabsTrigger>
                <TabsTrigger value='doctor'>Doctor</TabsTrigger>
              </TabsList>
            </CardAction>
          </CardHeader>
          <CardContent>
            <TabsContent value='user'>
              <Form {...userForm}>
                <form className='relative space-y-2' onSubmit={submitUser}>
                  <FormField
                    render={({ field }) => (
                      <CoverUpload
                        onImageChange={file => {
                          doctorForm.setValue('cover', file || null);
                          field.onChange(file || null);
                        }}
                        setIsUploading={setIsUploading}
                        imageUrl={url(field.value)}
                        className='h-80'
                      />
                    )}
                    control={userForm.control}
                    name='cover'
                  />
                  <FormField
                    render={({ field }) => (
                      <AvatarUpload
                        onFileChange={file => {
                          doctorForm.setValue('image', file || null);
                          field.onChange(file || null);
                        }}
                        className='absolute top-[calc(theme(spacing.80)-7rem)] left-4 size-24'
                        defaultAvatar={url(field.value)}
                      />
                    )}
                    control={userForm.control}
                    name='image'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Gwen Tennyson'
                            className='capitalize'
                            type='text'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={userForm.control}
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
                    control={userForm.control}
                    name='email'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Secret@123'
                            type='password'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={userForm.control}
                    name='password'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='+919876543210'
                            type='tel'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={userForm.control}
                    name='phone'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <FormControl>
                          <Select
                            defaultValue={field.value || String()}
                            onValueChange={field.onChange}>
                            <SelectTrigger className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
                              <SelectValue placeholder='Select a gender' />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='male'>Male</SelectItem>
                              <SelectItem value='female'>Female</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={userForm.control}
                    name='gender'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Moradabad'
                            className='capitalize'
                            type='text'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={userForm.control}
                    name='city'
                  />
                  <Button
                    disabled={
                      // !hasFormChanged(defaultUserValues, userFormState) ||
                      userForm.formState.isSubmitting || isUploading
                    }
                    className='cursor-pointer'
                    type='submit'>
                    {userForm.formState.isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            <TabsContent value='doctor'>
              <Form {...doctorForm}>
                <form className='relative space-y-2' onSubmit={submitDoctor}>
                  <FormField
                    render={({ field }) => (
                      <CoverUpload
                        onImageChange={file => {
                          userForm.setValue('cover', file || null);
                          field.onChange(file || null);
                        }}
                        setIsUploading={setIsUploading}
                        imageUrl={url(field.value)}
                        className='h-80'
                      />
                    )}
                    control={doctorForm.control}
                    name='cover'
                  />
                  <FormField
                    render={({ field }) => (
                      <AvatarUpload
                        onFileChange={file => {
                          userForm.setValue('image', file || null);
                          field.onChange(file || null);
                        }}
                        className='absolute top-[calc(theme(spacing.80)-7rem)] left-4 size-24'
                        defaultAvatar={url(field.value)}
                      />
                    )}
                    control={doctorForm.control}
                    name='image'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Gwen Tennyson'
                            className='capitalize'
                            type='text'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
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
                    control={doctorForm.control}
                    name='email'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Secret@123'
                            type='password'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='password'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='+919876543210'
                            type='tel'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='phone'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <FormControl>
                          <Select
                            defaultValue={field.value || String()}
                            onValueChange={field.onChange}>
                            <SelectTrigger className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
                              <SelectValue placeholder='Select a gender' />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='male'>Male</SelectItem>
                              <SelectItem value='female'>Female</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='gender'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experience</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={Number(field.value) || String()}
                            placeholder='1 Year'
                            type='number'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='experience'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value || String()}
                            placeholder='Moradabad'
                            className='capitalize'
                            type='text'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='city'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Specialities</FormLabel>
                        <FormControl>
                          <MultiSelect
                            options={props.user.specialitiesWithLabel}
                            placeholder='Select specialities...'
                            setSelectedValues={field.onChange}
                            selectedValues={field.value || []}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='specialities'
                  />
                  <FieldArray
                    render={({ fields, append, remove }) => (
                      <div className='grid gap-0.5'>
                        <div className='flex items-center justify-between'>
                          <Label>Timings</Label>
                          <Button
                            onClick={() =>
                              append({
                                id: crypto.randomUUID(),
                                time: '10:00:00',
                                day: Day.monday,
                                duration: 1
                              })
                            }
                            variant='ghost'
                            type='button'>
                            <PlusIcon className='h-4 w-4' />
                          </Button>
                        </div>
                        <ul className='space-y-2'>
                          {fields.map((time, index) => (
                            <li
                              className='grid grid-cols-[1fr_auto_auto_auto] gap-2'
                              key={time.id}>
                              <Controller
                                render={({ field }) => (
                                  <Select
                                    onValueChange={field.onChange}
                                    value={field.value}>
                                    <SelectTrigger>
                                      <SelectValue placeholder='Select a day' />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {Object.values(Day).map(day => (
                                        <SelectItem value={day} key={day}>
                                          {capitalize(day)}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                                name={`timings.${index}.day`}
                                control={doctorForm.control}
                              />
                              <Input
                                type='time'
                                step='1'
                                {...doctorForm.register(
                                  `timings.${index}.time`
                                )}
                              />
                              <Input
                                type='number'
                                min={1}
                                {...doctorForm.register(
                                  `timings.${index}.duration`,
                                  { valueAsNumber: true }
                                )}
                              />
                              <Button
                                onClick={() => remove(index)}
                                disabled={fields.length <= 1}
                                variant='ghost'
                                type='button'>
                                <TrashIcon className='h-4 w-4' />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    control={doctorForm.control}
                    name='timings'
                  />
                  <Button
                    disabled={
                      // !hasFormChanged(defaultDoctorValues, doctorFormState) ||
                      doctorForm.formState.isSubmitting || isUploading
                    }
                    className='cursor-pointer'
                    type='submit'>
                    {doctorForm.formState.isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
      <Footer />
    </div>
  );
}
