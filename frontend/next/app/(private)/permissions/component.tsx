'use client';

import { IconDotsVertical } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Permission, Role } from '@prisma/client';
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
  deletePermissions,
  deletePermission,
  updatePermission
} from '@/actions/permission';
import { DragHandle, DataTable } from '@/components/ui/data-table';
import { hasPermission, catchErrors } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import handler from '@/components/display-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { Input } from '@/components/ui/input';
import { MESSAGES } from '@/lib/constants';
import { roleSchema } from '@/lib/schemas';
import Footer from '@/components/footer';

export default function Component(props: {
  permissions: Permission[];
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
                  <TableCellViewer item={row.original} key={Date.now()} />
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
            ] as ColumnDef<Role>[]
          }
          button={
            <>
              <Button asChild>
                <Link href='/permissions/add'>Add</Link>
              </Button>
              <Button variant='secondary' asChild>
                <Link href='/permissions/assign'>Assign</Link>
              </Button>
            </>
          }
          filterConfig={[{ placeholder: 'Name...', id: 'name' }]}
          data={props.permissions}
        />
      )}
      <Footer />
    </div>
  );
}

export function TableCellViewer(props: { item: Role }) {
  const isMobile = useIsMobile();
  const form = useForm({
    defaultValues: { name: props.item.name },
    resolver: zodResolver(roleSchema)
  });

  const { handleSubmit } = useHookForm(
    handler,
    updatePermission.bind(null, props.item.id) as (
      data: unknown
    ) => Promise<unknown>
  );

  return (
    <Drawer direction={isMobile ? 'bottom' : 'right'}>
      <DrawerTrigger onClick={e => e.currentTarget.blur()} asChild>
        <Button className='text-foreground px-0 capitalize' variant='link'>
          {props.item.id.slice(-5)}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle className='capitalize'>{props.item.name}</DrawerTitle>
          <DrawerDescription>
            Change the details for the selected salt
          </DrawerDescription>
        </DrawerHeader>
        <Form {...form}>
          <form
            className='space-y-2 overflow-y-auto p-4 text-sm'
            onSubmit={form.handleSubmit(handleSubmit)}
            id='pharma-salt-form'>
            <FormField
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder='Atorvastatin'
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
          </form>
        </Form>
        <DrawerFooter>
          <Button
            disabled={form.formState.isLoading}
            className='cursor-pointer'
            form='pharma-salt-form'
            type='submit'>
            {form.formState.isLoading ? 'Saving...' : 'Save'}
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
              toast.promise(deletePermission(id as string), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.PHARMA_SALT.DELETED,
                loading: 'Deleting pharma salt',
                position: 'top-center'
              });

            if (isHeader)
              toast.promise(deletePermissions(ids as string[]), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.PHARMA_SALT.BULK_DELETED,
                loading: 'Deleting pharma salts',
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
