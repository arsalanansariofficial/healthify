'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Prisma, Role } from '@prisma/client';
import { useForm } from 'react-hook-form';
import { useCallback } from 'react';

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
import {
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
  Select
} from '@/components/ui/select';
import MultiSelect from '@/components/ui/multi-select';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { userRolesSchema } from '@/lib/schemas';
import { assignRoles } from '@/actions/role';
import Footer from '@/components/footer';

export default function Component({
  userId,
  roles,
  users
}: {
  users: Prisma.UserGetPayload<{ include: { roles: true } }>[];
  userId?: string;
  roles: Role[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const userRoles =
    users.find(u => u.id === userId)?.roles.map(v => v.id) || [];

  const form = useForm({
    defaultValues: {
      roles: roles.filter(v => userRoles.includes(v.id)).map(v => v.id),
      id: userId || String()
    },
    resolver: zodResolver(userRolesSchema)
  });

  const { handleSubmit, pending } = useHookForm(handler, assignRoles);

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams);

      params.set(key, value);
      router.push(`${pathname}?${params}`);
    },
    [pathname, router, searchParams]
  );

  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Assign roles</CardTitle>
          <CardDescription>
            Select the roles from the list that you want to assign
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-2'
              id='roles-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={v => {
                          updateParam('userId', v);
                          field.onChange(v);
                        }}
                        defaultValue={field.value}>
                        <SelectTrigger className='w-full [&_i]:px-2 [&_span[data-slot]]:block [&_span[data-slot]]:truncate'>
                          <SelectValue placeholder='Select a user' />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map(v => (
                            <SelectItem
                              className='flex items-center gap-2'
                              value={v.id}
                              key={v.id}>
                              <strong className='font-semibold capitalize'>
                                {v.name}
                              </strong>
                              <i>{v.email}</i>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='id'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Roles</FormLabel>
                    <FormControl>
                      <MultiSelect
                        options={roles.map(v => ({
                          label: v.name,
                          value: v.id
                        }))}
                        setSelectedValues={field.onChange}
                        selectedValues={field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='roles'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button
            className='cursor-pointer'
            disabled={pending}
            form='roles-form'
            type='submit'>
            {pending ? 'Adding roles...' : 'Add roles'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
