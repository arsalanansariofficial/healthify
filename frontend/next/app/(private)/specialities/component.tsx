'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ColumnDef } from '@tanstack/react-table';
import { Speciality } from '@prisma/client';
import { useForm } from 'react-hook-form';
import { User } from 'next-auth';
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
} from '@/components/ui/drawer';
import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenu
} from '@/components/ui/dropdown-menu';
import {
  FormControl,
  FormMessage,
  FormField,
  FormLabel,
  FormItem,
  Form
} from '@/components/ui/form';
import {
  deleteSpecialities,
  deleteSpeciality,
  updateSpeciality
} from '@/actions/speciality';
import { DragHandle, DataTable } from '@/components/ui/data-table';
import { hasPermission, catchErrors } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import handler from '@/components/display-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { Input } from '@/components/ui/input';
import { MESSAGES } from '@/lib/constants';
import { nameSchema } from '@/lib/schemas';
import Footer from '@/components/footer';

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

  const { handleSubmit, pending } = useHookForm(
    handler,
    updateSpeciality.bind(null, props.item.id) as (
      data: unknown
    ) => Promise<unknown>,
    true
  );

  const form = useForm({
    defaultValues: { name: String() },
    resolver: zodResolver(nameSchema)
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
              onSubmit={form.handleSubmit(handleSubmit)}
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
            className='cursor-pointer'
            form='speciality-form'
            disabled={pending}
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
                success: MESSAGES.SPECIALITY.DELETED,
                loading: 'Deleting speciality',
                position: 'top-center'
              });

            if (
              isHeader &&
              hasPermission(user.permissions, 'delte:specialities')
            )
              toast.promise(deleteSpecialities(ids as string[]), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.SPECIALITY.BULK_DELETED,
                loading: 'Deleting specialities',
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
