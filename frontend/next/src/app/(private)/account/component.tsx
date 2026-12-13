'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Gender, Prisma, Day } from '@prisma/client';
import { useWatch, useForm } from 'react-hook-form';
import { TrashIcon, PlusIcon } from 'lucide-react';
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
import { updateDoctorProfile, updateUserProfile } from '@/private/account/page';
import { hasFormChanged, getImageUrl, hasRole, action } from '@/lib/utils';
import MultiSelect from '@/lib/components/ui/multi-select';
import AvatarUpload from '@/lib/components/avatar-upload';
import CoverUpload from '@/lib/components/cover-upload';
import { type Payload, payload } from '@/lib/payload';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import { Label } from '@/lib/components/ui/label';
import Footer from '@/lib/components/footer';

export default function Component(props: {
  user: Prisma.UserGetPayload<{
    include: {
      timings: { omit: { createdAt: true; updatedAt: true; userId: true } };
      roles: { include: { permissions: true } };
      specialities: true;
    };
    omit: { password: true };
  }>;
  specialities: { value: string; label: string }[];
}) {
  const [isUploading, setIsUploading] = useState(false);
  const { specialities, user } = props;
  const router = useRouter();

  const [role, setRole] = useState(
    hasRole({ roles: user.roles, name: 'doctor' }) ? 'doctor' : 'user'
  );

  const defaultUserValues = {
    ...user,
    gender: user.gender || String(),
    phone: user.phone || String(),
    city: user.city || String(),
    password: String()
  } as Payload['userProfile'];

  const defaultDoctorValues = {
    ...defaultUserValues,
    timings: user.timings.length
      ? user.timings
      : [{ time: '10:00:00', day: Day.monday, duration: 1, id: '1' }],
    specialities: user.specialities.map(s => s.id),
    gender: (user.gender as Gender) || String(),
    experience: user.experience || 0
  } as Payload['doctorProfile'];

  const userForm = useForm({
    resolver: zodResolver(payload.userProfile),
    defaultValues: defaultUserValues
  });

  const doctorForm = useForm({
    resolver: zodResolver(payload.doctorProfile),
    defaultValues: defaultDoctorValues
  });

  const submitDoctor = doctorForm.handleSubmit(async data => {
    await action({
      async handler(data) {
        return await updateDoctorProfile({ doctorId: props.user.id, data });
      },
      loading: 'Updating...',
      data
    });

    router.refresh();
  });

  const doctorFormState = useWatch({ control: doctorForm.control });
  const userFormState = useWatch({ control: userForm.control });

  const submitUser = userForm.handleSubmit(async data => {
    await action({
      async handler(data) {
        return await updateUserProfile({ userId: props.user.id, data });
      },
      loading: 'Updating...',
      data
    });

    router.refresh();
  });

  return (
    <div className='grid h-full gap-8 lg:mx-auto lg:w-10/12'>
      <Tabs onValueChange={setRole} defaultValue={role}>
        <Card>
          <CardHeader>
            <CardTitle className='capitalize'>{user.name}</CardTitle>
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
                        imageUrl={
                          field.value instanceof File
                            ? URL.createObjectURL(field.value)
                            : field.value!
                        }
                        onImageChange={file => {
                          doctorForm.setValue('cover', file || null);
                          field.onChange(file || null);
                        }}
                        setIsUploading={setIsUploading}
                        className='h-80'
                      />
                    )}
                    control={userForm.control}
                    name='cover'
                  />
                  <FormField
                    render={({ field }) => (
                      <AvatarUpload
                        defaultAvatar={
                          field.value instanceof File
                            ? URL.createObjectURL(field.value)
                            : getImageUrl({
                                hasOAuth: user.hasOAuth,
                                image: field.value
                              })
                        }
                        onFileChange={file => {
                          doctorForm.setValue('image', file || null);
                          field.onChange(file || null);
                        }}
                        className='absolute top-[calc(theme(spacing.80)-7rem)] left-4 size-24'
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
                            onValueChange={field.onChange}
                            defaultValue={field.value}>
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
                      !hasFormChanged(defaultUserValues, userFormState) ||
                      userForm.formState.isSubmitting ||
                      isUploading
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
                        imageUrl={
                          field.value instanceof File
                            ? URL.createObjectURL(field.value)
                            : getImageUrl({
                                hasOAuth: user.hasOAuth,
                                image: field.value
                              })
                        }
                        onImageChange={file => {
                          userForm.setValue('cover', file || null);
                          field.onChange(file || null);
                        }}
                        setIsUploading={setIsUploading}
                        className='h-80'
                      />
                    )}
                    control={doctorForm.control}
                    name='cover'
                  />
                  <FormField
                    render={({ field }) => (
                      <AvatarUpload
                        defaultAvatar={
                          field.value instanceof File
                            ? URL.createObjectURL(field.value)
                            : getImageUrl({
                                hasOAuth: user.hasOAuth,
                                image: field.value
                              })
                        }
                        onFileChange={file => {
                          userForm.setValue('image', file || null);
                          field.onChange(file || null);
                        }}
                        className='absolute top-[calc(theme(spacing.80)-7rem)] left-4 size-24'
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
                            onValueChange={field.onChange}
                            defaultValue={field.value}>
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
                            {...{ ...field, value: field.value as number }}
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
                            placeholder='Select specialities ...'
                            setSelectedValues={field.onChange}
                            selectedValues={field.value}
                            options={specialities}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='specialities'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className='grid gap-0.5'>
                            <div className='flex items-center justify-between'>
                              <Label>Timings</Label>
                              <Button
                                onClick={() => {
                                  field.onChange([
                                    ...field.value,
                                    {
                                      id: crypto.randomUUID().slice(0, 5),
                                      time: '10:00:00',
                                      day: Day.monday,
                                      duration: 1
                                    }
                                  ]);
                                }}
                                variant='ghost'
                                type='button'>
                                <PlusIcon className='h-4 w-4' />
                              </Button>
                            </div>
                            <div className='space-y-2'>
                              <ul className='space-y-2'>
                                {field.value.map((time, index) => (
                                  <li
                                    className='grid grid-cols-[1fr_auto_auto_auto] gap-2'
                                    key={time.id}>
                                    <Select
                                      onValueChange={value => {
                                        const time = field.value.slice();
                                        time[index]!.day = value as Day;
                                        field.onChange(time);
                                      }}
                                      defaultValue={time.day}>
                                      <SelectTrigger className='w-full [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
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
                                    <Input
                                      onChange={e => {
                                        const time = field.value.slice();
                                        time[index]!.time = e.target.value;
                                        field.onChange(time);
                                      }}
                                      className='bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none'
                                      defaultValue={time.time}
                                      type='time'
                                      step='1'
                                    />
                                    <Input
                                      min={1}
                                      {...field}
                                      onChange={e => {
                                        const time = field.value.slice();
                                        time[index]!.duration = Number(
                                          e.target.value
                                        );
                                        field.onChange(time);
                                      }}
                                      value={time.duration as number}
                                      type='number'
                                    />
                                    <Button
                                      onClick={() => {
                                        if (index) {
                                          const newTimings =
                                            field.value.slice();
                                          newTimings.splice(index, 1);
                                          field.onChange(newTimings);
                                        }
                                      }}
                                      disabled={!index}
                                      variant='ghost'
                                      type='button'>
                                      <TrashIcon className='h-4 w-4' />
                                    </Button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={doctorForm.control}
                    name='timings'
                  />
                  <Button
                    disabled={
                      !hasFormChanged(defaultDoctorValues, doctorFormState) ||
                      doctorForm.formState.isSubmitting ||
                      isUploading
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
