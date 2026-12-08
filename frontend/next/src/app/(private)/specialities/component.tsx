'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import { type ColumnDef } from '@tanstack/react-table';
import { zodResolver } from '@hookform/resolvers/zod';
import { type Speciality } from '@prisma/client';
import { useForm } from 'react-hook-form';
import { type User } from 'next-auth';
import { toast } from 'sonner';
import Link from 'next/link';

import {
  DrawerDescription,
  DrawerTrigger,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerClose,
  DrawerTitle,
  Drawer
} from '@/lib/components/ui/drawer';
import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenu
} from '@/lib/components/ui/dropdown-menu';
import {
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import {
  deleteSpecialities,
  deleteSpeciality
} from '@/private/specialities/page';
import { DragHandle, DataTable } from '@/lib/components/ui/data-table';
import action, { hasPermission, catchErrors } from '@/lib/utils';
import { updateSpeciality } from '@/private/doctors/page';
import { Checkbox } from '@/lib/components/ui/checkbox';
import { useIsMobile } from '@/lib/hooks/use-mobile';
import { Button } from '@/lib/components/ui/button';
import { Input } from '@/lib/components/ui/input';
import Footer from '@/lib/components/footer';
import { nameSchema } from '@/lib/payload';

export default function Component(props: {
  specialities: Speciality[];
  user: User;
}) {
  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      {hasPermission(props.user.permissions, 'view:specialities') && (
        <DataTable
          columns={
            [
              {
                cell: ({ row }) =>
                  hasPermission(
                    props.user.permissions,
                    'update:specialities'
                  ) && <DragHandle id={row.original.id} />,
                id: 'drag'
              },
              {
                header: ({ table }) =>
                  hasPermission(
                    props.user.permissions,
                    'update:specialities'
                  ) && (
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
                cell: ({ row }) =>
                  hasPermission(
                    props.user.permissions,
                    'update:specialities'
                  ) && (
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
                cell: ({ row }) =>
                  hasPermission(props.user.permissions, 'update:speciality') ? (
                    <TableCellViewer item={row.original} key={Date.now()} />
                  ) : (
                    <span>{row.original.name}</span>
                  ),
                accessorKey: 'id',
                header: 'Id',
                id: 'id'
              },
              {
                cell: ({ row }) => (
                  <span className='capitalize'>{row.original.name}</span>
                ),
                accessorKey: 'name',
                enableHiding: false,
                header: 'Name',
                id: 'name'
              },
              {
                cell: ({ row }) =>
                  hasPermission(
                    props.user.permissions,
                    'update:specialities'
                  ) && (
                    <Menu
                      id={row.original.id.toString()}
                      user={props.user}
                      isHeader={false}
                    />
                  ),
                header: ({ table }) => (
                  <Menu
                    ids={table
                      .getSelectedRowModel()
                      .rows.map(r => r.original.id.toString())}
                    user={props.user}
                    isHeader={true}
                  />
                ),
                id: 'actions'
              }
            ] as ColumnDef<Speciality>[]
          }
          button={
            <Button asChild>
              <Link href='/specialities/add'>Add</Link>
            </Button>
          }
          filterConfig={[{ placeholder: 'Name', id: 'name' }]}
          data={props.specialities}
        />
      )}
      <Footer />
    </div>
  );
}

export function TableCellViewer(props: { item: Speciality }) {
  const isMobile = useIsMobile();

  const form = useForm({
    defaultValues: { name: String() },
    resolver: zodResolver(nameSchema)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data =>
        await updateSpeciality({ id: props.item.id, data }),
      loading: 'Updating...',
      data
    });
  });

  return (
    <Drawer direction={isMobile ? 'bottom' : 'right'}>
      <DrawerTrigger onClick={e => e.currentTarget.blur()} asChild>
        <Button className='text-foreground px-0' variant='link'>
          {props.item.id.slice(-5)}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className='gap-1'>
          <DrawerTitle>Speciality</DrawerTitle>
          <DrawerDescription>
            You can change the name for the selected speciality
          </DrawerDescription>
        </DrawerHeader>
        <div className='flex flex-col gap-4 overflow-y-auto px-4 text-sm'>
          <Form {...form}>
            <form
              onSubmit={handleSubmit}
              className='space-y-2'
              id='speciality-form'>
              <FormField
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Speciality</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='Physician' type='name' />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
                control={form.control}
                name='name'
              />
            </form>
          </Form>
        </div>
        <DrawerFooter>
          <Button
            disabled={form.formState.isSubmitting}
            className='cursor-pointer'
            form='speciality-form'
            type='submit'>
            {form.formState.isSubmitting ? 'Saving...' : 'Save'}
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
  user,
  ids,
  id
}: {
  isHeader: boolean;
  ids?: string[];
  id?: string;
  user: User;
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
            if (
              !isHeader &&
              hasPermission(user.permissions, 'delete:speciality')
            )
              toast.promise(deleteSpeciality(id as string), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: 'Deleted successfully.',
                loading: 'Deleting...',
                position: 'top-center'
              });

            if (
              isHeader &&
              hasPermission(user.permissions, 'delete:specialities')
            )
              toast.promise(deleteSpecialities(ids as string[]), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: 'Deleted successfully.',
                loading: 'Deleting...',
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
