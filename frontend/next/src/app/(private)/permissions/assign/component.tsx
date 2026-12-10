'use client';

import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { type Role } from '@prisma/client';
import { useForm } from 'react-hook-form';
import { capitalize } from 'moderndash';
import { type User } from 'next-auth';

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
import { assignPermissions } from '@/private/permissions/assign/page';
import MultiSelect from '@/lib/components/ui/multi-select';
import { Button } from '@/lib/components/ui/button';
import Footer from '@/lib/components/footer';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component(props: {
  permissions: { label: string; value: string }[];
  assigned: string[];
  role?: string;
  roles: Role[];
  user: User;
}) {
  const searchParams = useSearchParams();
  const role = props.role || String();
  const pathname = usePathname();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      name: props.roles.some(r => r.name === role) ? role : String(),
      permissions: props.assigned
    },
    resolver: zodResolver(payload.rolePermissions)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({ handler: assignPermissions, loading: 'Updating...', data });
    router.refresh();
  });

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams);

    params.set(key, value);
    router.push(`${pathname}?${params}`);
  }

  return (
    <div className='flex h-full flex-col lg:mx-auto lg:w-10/12'>
      <Card>
        <CardHeader>
          <CardTitle>Add permissions for a given role</CardTitle>
          <CardDescription>
            Select a given role from the dropdown and choose the permissions to
            assign to that role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              id='role-permissions-form'
              onSubmit={handleSubmit}
              className='space-y-2'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={role => {
                          field.onChange(role);
                          updateParam('role', role);
                        }}
                        value={field.value}
                        name='role'>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select a role' />
                        </SelectTrigger>
                        <SelectContent>
                          {props.roles.map(role => (
                            <SelectItem
                              className='capitalize'
                              value={role.name}
                              key={role.id}>
                              {capitalize(role.name)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    <FormLabel>Permissions</FormLabel>
                    <FormControl>
                      <MultiSelect
                        placeholder='Select permissions...'
                        setSelectedValues={field.onChange}
                        selectedValues={field.value}
                        options={props.permissions}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='permissions'
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter>
          <Button
            disabled={form.formState.isSubmitting}
            form='role-permissions-form'
            className='cursor-pointer'
            type='submit'>
            {form.formState.isSubmitting
              ? 'Assigning permissions...'
              : 'Assign permissions'}
          </Button>
        </CardFooter>
      </Card>
      <Footer />
    </div>
  );
}
