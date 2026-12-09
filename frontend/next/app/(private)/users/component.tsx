'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { User as PrismaUser } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { User } from 'next-auth';
import { toast } from 'sonner';
import Link from 'next/link';

import {
  DrawerDescription,
  DrawerContent,
  DrawerTrigger,
  DrawerFooter,
  DrawerHeader,
  DrawerClose,
  DrawerTitle,
  Drawer
} from '@/components/ui/drawer';
import {
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenu
} from '@/components/ui/dropdown-menu';
import {
  FormMessage,
  FormControl,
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
import {
  deleteUsers,
  verifyEmail,
  deleteUser,
  updateUser
} from '@/actions/user';
import { DragHandle, DataTable } from '@/components/ui/data-table';
import { hasPermission, catchErrors } from '@/lib/utils';
import { ChartConfig } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import handler from '@/components/display-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import useHookForm from '@/hooks/use-hook-form';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { MESSAGES } from '@/lib/constants';
import { userSchema } from '@/lib/schemas';
import Footer from '@/components/footer';
import Chart from '@/components/chart';

type yesNo = 'yes' | 'no';

export default function Component(props: {
  cardsData: {
    description: string;
    subtitle: string;
    summary: string;
    action: string;
    title: string;
  }[];
  chartData: { month: string; users: number }[];
  chartConfig: ChartConfig;
  users: PrismaUser[];
  user: User;
}) {
  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      {hasPermission(props.user.permissions, 'view:users') && (
        <DataTable
          columns={
            [
              {
                cell: ({ row }) => <DragHandle id={row.original.id} />,
                id: 'drag'
              },
              {
                header: ({ table }) => (
                  <Checkbox
                    checked={
                      table.getIsAllPageRowsSelected() ||
                      (table.getIsSomePageRowsSelected() && 'indeterminate')
                    }
                    onCheckedChange={value =>
                      table.toggleAllPageRowsSelected(Boolean(value))
                    }
                    aria-label='Select all'
                  />
                ),
                cell: ({ row }) => (
                  <Checkbox
                    onCheckedChange={value =>
                      row.toggleSelected(Boolean(value))
                    }
                    checked={row.getIsSelected()}
                    aria-label='Select row'
                  />
                ),
                enableSorting: false,
                enableHiding: false,
                id: 'select'
              },
              {
                cell: ({ row }) => (
                  <TableCellViewer
                    chartConfig={props.chartConfig}
                    chartData={props.chartData}
                    item={row.original}
                    key={Date.now()}
                  />
                ),
                enableHiding: false,
                accessorKey: 'id',
                header: 'Id'
              },
              {
                cell: ({ row }) => (
                  <span className='capitalize'>{row.original.name}</span>
                ),
                accessorKey: 'name',
                enableHiding: false,
                header: 'Name'
              },
              {
                cell: ({ row }) => (
                  <Badge className='text-muted-foreground' variant='outline'>
                    {row.original.email}
                  </Badge>
                ),
                accessorKey: 'email',
                header: 'Email'
              },
              {
                cell: ({ row }) => (
                  <Switch
                    onCheckedChange={async () =>
                      toast.promise(
                        verifyEmail(row.original.email || String()),
                        {
                          error(error) {
                            const { message } = catchErrors(error as Error);
                            return (
                              <span className='text-destructive'>
                                {message}
                              </span>
                            );
                          },
                          loading: 'Verifying Email',
                          position: 'top-center',
                          success: 'Done'
                        }
                      )
                    }
                    checked={Boolean(
                      props.users.find(
                        user => row.original.email === user.email
                      )?.emailVerified
                    )}
                    className='mx-auto block'
                    id='verify-email'
                  />
                ),
                header: () => (
                  <div className='flex justify-center'>Email Verified</div>
                ),
                accessorKey: 'emailVerified'
              },
              {
                header: ({ table }) => (
                  <Menu
                    ids={table
                      .getSelectedRowModel()
                      .rows.map(r => r.original.id.toString())}
                    isHeader={true}
                  />
                ),
                cell: ({ row }) => (
                  <Menu id={row.original.id.toString()} isHeader={false} />
                ),
                id: 'actions'
              }
            ] as ColumnDef<PrismaUser>[]
          }
          filterConfig={[
            { placeholder: 'Name...', id: 'name' },
            { placeholder: 'Email...', id: 'email' }
          ]}
          button={
            <Button asChild>
              <Link href='/users/add'>Add</Link>
            </Button>
          }
          data={props.users}
        />
      )}
      <Footer />
    </div>
  );
}

export function TableCellViewer(props: {
  chartData: { month: string; users: number }[];
  chartConfig: ChartConfig;
  item: PrismaUser;
}) {
  const isMobile = useIsMobile();
  const form = useForm({ resolver: zodResolver(userSchema) });

  const { handleSubmit, pending } = useHookForm(
    handler,
    updateUser.bind(null, props.item.id) as (data: unknown) => Promise<unknown>
  );

  return (
    <Drawer direction={isMobile ? 'bottom' : 'right'}>
      <DrawerTrigger onClick={e => e.currentTarget.blur()} asChild>
        <Button className='text-foreground px-0 capitalize' variant='link'>
          {props.item.id.slice(-5)}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className='gap-1'>
          <DrawerTitle>Users Chart</DrawerTitle>
          <DrawerDescription>
            Showing total users for the last 6 months
          </DrawerDescription>
        </DrawerHeader>
        <div className='flex flex-col gap-4 overflow-y-auto px-4 text-sm'>
          {!isMobile && (
            <Chart
              chartConfig={props.chartConfig}
              data={props.chartData}
              dataKey='users'
            />
          )}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className='space-y-2'
              id='user-form'>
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
                control={form.control}
                name='password'
              />
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Verified</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value as yesNo}>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Select a status' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='no'>No</SelectItem>
                          <SelectItem value='yes'>Yes</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                defaultValue={props.item.emailVerified ? 'yes' : 'no'}
                control={form.control}
                name='emailVerified'
              />
            </form>
          </Form>
        </div>
        <DrawerFooter>
          <Button
            className='cursor-pointer'
            disabled={pending}
            form='user-form'
            type='submit'>
            {pending ? 'Saving...' : 'Save'}
          </Button>
          <DrawerClose asChild>
            <Button variant='outline'>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function Menu({
  isHeader = false,
  ids,
  id
}: {
  isHeader: boolean;
  ids?: string[];
  id?: string;
}) {
  const menuTrigger = (
    <DropdownMenuTrigger asChild>
      <Button
        className='data-[state=open]:bg-muted text-muted-foreground flex size-8'
        variant='ghost'
        size='icon'>
        <IconDotsVertical />
        <span className='sr-only'>Open menu</span>
      </Button>
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {!isHeader && menuTrigger}
      {ids && ids.length > 0 && isHeader && menuTrigger}
      <DropdownMenuContent className='w-32' align='end'>
        <DropdownMenuItem
          onClick={async () => {
            if (!isHeader)
              toast.promise(deleteUser(id as string), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.USER.DELETED,
                loading: 'Deleting user',
                position: 'top-center'
              });

            if (isHeader)
              toast.promise(deleteUsers(ids as string[]), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.USER.BULK_DELETED,
                loading: 'Deleting users',
                position: 'top-center'
              });
          }}
          variant='destructive'>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
