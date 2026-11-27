'use client';

import { AppointmentStatus, type Appointment } from '@prisma/client';
import { Printer, Check, Trash, X } from 'lucide-react';
import { IconDotsVertical } from '@tabler/icons-react';
import { type ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { type User } from 'next-auth';
import { isSameDay } from 'date-fns';
import { toast } from 'sonner';
import Link from 'next/link';

import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenu
} from '~/components/ui/dropdown-menu';
import action, {
  hasPermission,
  catchErrors,
  formatTime,
  threshold,
  getDate,
  hasRole
} from '~/lib/utils';
import { DragHandle, DataTable } from '~/components/ui/data-table';
import { type BadgeVariant, Badge } from '~/components/ui/badge';
import { Checkbox } from '~/components/ui/checkbox';
import { Button } from '~/components/ui/button';
import Footer from '~/components/footer';
import { env } from '~/lib/config';

import {
  updateAppointmentStatus,
  deleteAppointments,
  deleteAppointment
} from './page';

type Row = {
  status: AppointmentStatus;
  patient: string;
  doctor: string;
  time: string;
  id: string;
  date: Date;
};

export default function Component(props: {
  appointments: (Appointment & Row)[];
  user: User;
}) {
  const isAdmin = hasRole(props.user.roles, 'admin');
  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      {hasPermission(props.user.permissions, 'view:appointments') && (
        <DataTable
          columns={
            [
              {
                cell({ row }) {
                  return isAdmin && <DragHandle id={row.original.id} />;
                },
                id: 'drag'
              },
              {
                header({ table }) {
                  return (
                    isAdmin && (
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
                    )
                  );
                },
                cell: ({ row }) =>
                  isAdmin && (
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
                cell({ row }) {
                  return (
                    <Link href={`/appointments/${row.original.id}`}>
                      {row.original.id.slice(-5)}
                    </Link>
                  );
                },
                enableHiding: false,
                accessorKey: 'id',
                header: 'Id',
                id: 'id'
              },
              {
                cell({ row }) {
                  return (
                    <span className='capitalize'>{row.original.doctor}</span>
                  );
                },
                accessorKey: 'doctor',
                enableHiding: false,
                header: 'Doctor',
                id: 'doctor'
              },
              {
                cell({ row }) {
                  return (
                    <span className='capitalize'>{row.original.patient}</span>
                  );
                },
                accessorKey: 'patient',
                enableHiding: false,
                header: 'Patient',
                id: 'patient'
              },
              {
                cell({ row }) {
                  const { time } = row.original;
                  return <span>{formatTime(time as string)}</span>;
                },
                accessorKey: 'time',
                header: 'Time',
                id: 'time'
              },
              {
                cell({ row }) {
                  let variant: BadgeVariant = 'default';
                  const { status } = row.original;

                  if (status === 'pending') variant = 'outline';
                  if (status === 'confirmed') variant = 'secondary';
                  if (status === AppointmentStatus.cancelled)
                    variant = 'destructive';

                  return (
                    <Badge className='capitalize' variant={variant}>
                      {status}
                    </Badge>
                  );
                },
                accessorKey: 'status',
                header: 'Status',
                id: 'status'
              },
              {
                cell({ row }) {
                  return (
                    <span>{getDate(row.original.date.toString(), false)}</span>
                  );
                },
                filterFn(row, columnId, value) {
                  return isSameDay(row.getValue(columnId), value);
                },
                accessorKey: 'date',
                header: 'Date',
                id: 'date'
              },
              {
                header({ table }) {
                  return isAdmin ? (
                    <HeaderMenu
                      ids={table
                        .getSelectedRowModel()
                        .rows.map(r => r.original.id.toString())}
                    />
                  ) : null;
                },
                cell({ row }) {
                  return <Menu appointment={row.original} user={props.user} />;
                },
                id: 'actions'
              }
            ] as ColumnDef<Appointment & Row>[]
          }
          filterConfig={
            isAdmin
              ? [
                  { placeholder: 'Patient', id: 'patient' },
                  { placeholder: 'Date', type: 'date', id: 'date' },
                  { placeholder: 'Time', type: 'time', id: 'time' }
                ]
              : [
                  { placeholder: 'Date', type: 'date', id: 'date' },
                  { placeholder: 'Time', type: 'time', id: 'time' }
                ]
          }
          data={props.appointments}
        />
      )}
      <Footer />
    </div>
  );
}

function Menu(props: { appointment: Row; user: User }) {
  const { status, date, time, id } = props.appointment;
  const isInFuture = threshold(date, time, env.SESSION_EXPIRES_AT * 1000);
  const form = useForm();

  const confirmAppointment = form.handleSubmit(async () => {
    await action({
      async handler() {
        return await updateAppointmentStatus({ status: 'confirmed', id });
      },
      loading: 'Updating appointment.',
      data: undefined
    });
  });

  const cancelAppointment = form.handleSubmit(async () => {
    await action({
      async handler() {
        return await updateAppointmentStatus({
          status: AppointmentStatus.cancelled,
          id
        });
      },
      loading: 'Updating appointment.',
      data: undefined
    });
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className='data-[state=open]:bg-muted text-muted-foreground flex size-8'
          variant='ghost'
          size='icon'>
          <IconDotsVertical />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-32' align='end'>
        {hasRole(props.user.roles, 'admin') && (
          <DropdownMenuItem
            onClick={() => {
              toast.promise(deleteAppointment(id), {
                error: error => (
                  <span className='text-destructive'>{error.message}</span>
                ),
                loading: 'Deleting appointment...',
                success: 'Deleted successfully.',
                position: 'top-center'
              });
            }}
            className='d-flex cursor-pointer items-center justify-between gap-1'
            variant='destructive'>
            <span>Delete</span>
            <Trash />
          </DropdownMenuItem>
        )}
        {isInFuture &&
          (status === 'pending' || status === 'confirmed') &&
          hasPermission(props.user.permissions, 'cancel:appointment') && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={form.formState.isSubmitting}
              onClick={cancelAppointment}>
              <span>
                {form.formState.isSubmitting ? 'Updating...' : 'Cancel'}
              </span>
              <X />
            </DropdownMenuItem>
          )}
        {isInFuture &&
          status === 'pending' &&
          hasPermission(props.user.permissions, 'confirm:appointment') && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={form.formState.isSubmitting}
              onClick={confirmAppointment}>
              <span>
                {form.formState.isSubmitting ? 'Updating...' : 'Confirm'}
              </span>
              <Check />
            </DropdownMenuItem>
          )}
        {status === 'confirmed' &&
          hasPermission(props.user.permissions, 'view:receipt') && (
            <DropdownMenuItem>
              <Link
                className='flex w-full items-center justify-between gap-1'
                href={`/appointments/${id}/receipt`}>
                <span>Receipt</span>
                <Printer />
              </Link>
            </DropdownMenuItem>
          )}
        {(status === 'cancelled' || status === 'done') && (
          <DropdownMenuItem className='flex w-full items-center justify-between gap-1'>
            <span>Receipt</span>
            <Printer />
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HeaderMenu({ ids }: { ids: string[] }) {
  return (
    <DropdownMenu>
      {ids.length > 0 && (
        <DropdownMenuTrigger asChild>
          <Button
            className='data-[state=open]:bg-muted text-muted-foreground flex size-8'
            variant='ghost'
            size='icon'>
            <IconDotsVertical />
            <span className='sr-only'>Open menu</span>
          </Button>
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent className='w-32' align='end'>
        <DropdownMenuItem
          onClick={async () => {
            toast.promise(deleteAppointments(ids), {
              error(error) {
                const { message } = catchErrors(error as Error);
                return <span className='text-destructive'>{message}</span>;
              },
              success: 'Deleted successfully.',
              loading: 'Deleting appointments',
              position: 'top-center'
            });
          }}
          className='flex cursor-pointer items-center justify-between gap-1'
          variant='destructive'>
          <span>Delete</span>
          <Trash />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
