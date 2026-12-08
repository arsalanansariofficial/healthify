'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { type Role, Prisma } from '@prisma/client';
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
import {
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
  Select
} from '@/lib/components/ui/select';
import MultiSelect from '@/lib/components/ui/multi-select';
import { assignRoles } from '@/private/roles/assign/page';
import { Button } from '@/lib/components/ui/button';
import { userRolesSchema } from '@/lib/payload';
import Footer from '@/lib/components/footer';
import action from '@/lib/utils';

export default function Component(props: {
  users: Prisma.UserGetPayload<{ include: { roles: true } }>[];
  userId?: string;
  roles: Role[];
}) {
  const { userId, users, roles } = props;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      roles: roles
        .filter(v =>
          users
            .find(u => u.id === userId)
            ?.roles.map(v => v.id)
            ?.includes(v.id)
        )
        .map(v => v.id),
      id: userId || String()
    },
    resolver: zodResolver(userRolesSchema)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({ loading: 'Updating roles...', handler: assignRoles, data });
  });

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
            <form onSubmit={handleSubmit} className='space-y-2' id='roles-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={v => {
                          const params = new URLSearchParams(searchParams);
                          params.set('userId', v);

                          router.push(`${pathname}?${params}`);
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
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='roles-form'
            type='submit'>
            {form.formState.isSubmitting
              ? 'Assigning roles...'
              : 'Assign roles'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
