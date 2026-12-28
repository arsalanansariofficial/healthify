'use client';

import { type TimeSlot, Prisma, Day } from '@prisma/client';
import { FieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { type UserPayload, userPayload } from '@/modules/user/payload';
import MultiSelect from '@/lib/components/ui/multi-select';
import AvatarUpload from '@/lib/components/avatar-upload';
import CoverUpload from '@/lib/components/cover-upload';
import { Button } from '@/lib/components/ui/button';
import { hasRole, action, url } from '@/lib/utils';
import { Input } from '@/lib/components/ui/input';
import { Label } from '@/lib/components/ui/label';
import Footer from '@/lib/components/footer';
import { updateUser } from '@/modules/user';

export default function Component(props: {
  user: Prisma.UserGetPayload<{
    include: { roles: { include: { permissions: true } } };
    omit: { password: true };
  }> & { specialities?: string[]; timings?: TimeSlot[] };
  specLabels: { value: string; label: string }[];
  specialities: string[];
}) {
  const [role, setRole] = useState<UserPayload['update']['roles']>(
    hasRole({ roles: props.user.roles, name: 'doctor' }) ? 'doctor' : 'user'
  );

  const form = useForm({
    defaultValues: { ...props.user, roles: role },
    resolver: zodResolver(userPayload.update)
  });

  const submitDoctor = form.handleSubmit(async data => {
    await action({ loading: 'Updating...', handler: updateUser, data });
    router.refresh();
  });

  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const { defaultValues, isSubmitting, isDirty } = form.formState;
  const changed = isDirty || defaultValues?.roles !== role;
  const submitting = isSubmitting || isUploading;

  return (
    <div className='grid h-full gap-8 lg:mx-auto lg:w-10/12'>
      <Tabs
        onValueChange={value => {
          const role = value as UserPayload['update']['roles'];
          form.setValue('roles', role);
          setRole(role);
        }}
        defaultValue={role}>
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
            <Form {...form}>
              <form className='relative space-y-2' onSubmit={submitDoctor}>
                <FormField
                  render={({ field }) => (
                    <CoverUpload
                      setIsUploading={setIsUploading}
                      onImageChange={field.onChange}
                      imageUrl={url(field.value)}
                      className='h-80'
                    />
                  )}
                  control={form.control}
                  name='cover'
                />
                <FormField
                  render={({ field }) => (
                    <AvatarUpload
                      className='absolute top-[calc(theme(spacing.80)-7rem)] left-4 size-24'
                      defaultAvatar={url(field.value)}
                      onFileChange={field.onChange}
                    />
                  )}
                  control={form.control}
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
                  control={form.control}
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
                  control={form.control}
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
                  control={form.control}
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
                  control={form.control}
                  name='city'
                />
                <TabsContent className='space-y-2' value='doctor'>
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
                    control={form.control}
                    name='experience'
                  />
                  <FormField
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Specialities</FormLabel>
                        <FormControl>
                          <MultiSelect
                            placeholder='Select specialities...'
                            setSelectedValues={field.onChange}
                            selectedValues={field.value || []}
                            options={props.specLabels}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    control={form.control}
                    name='specialities'
                  />
                  <FieldArray
                    render={({ fields, append, remove }) => (
                      <div className='space-y-2'>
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
                            className='h-auto cursor-pointer'
                            disabled={submitting}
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
                              <FormField
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Select
                                        onValueChange={field.onChange}
                                        value={field.value}>
                                        <SelectTrigger className='w-full'>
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
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                                name={`timings.${index}.day`}
                                control={form.control}
                              />
                              <FormField
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input type='time' step='1' {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                                name={`timings.${index}.time`}
                                control={form.control}
                              />
                              <FormField
                                render={() => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type='number'
                                        min={1}
                                        {...form.register(
                                          `timings.${index}.duration`,
                                          { valueAsNumber: true }
                                        )}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                                name={`timings.${index}.duration`}
                                control={form.control}
                              />
                              <Button
                                disabled={fields.length <= 1 || submitting}
                                onClick={() => remove(index)}
                                className='cursor-pointer'
                                variant='ghost'
                                type='button'>
                                <TrashIcon className='h-4 w-4' />
                              </Button>
                            </li>
                          ))}
                        </ul>
                        <FormField
                          render={() => (
                            <FormItem>
                              <FormMessage />
                            </FormItem>
                          )}
                          control={form.control}
                          name='timings'
                        />
                      </div>
                    )}
                    control={form.control}
                    name='timings'
                  />
                </TabsContent>
                <Button
                  disabled={!changed || submitting}
                  className='cursor-pointer'
                  type='submit'>
                  {form.formState.isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </Tabs>
      <Footer />
    </div>
  );
}
