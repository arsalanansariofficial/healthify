'use client';

import { AppointmentStatus, type Appointment, Prisma } from '@prisma/client';
import { Printer, Check, Trash, X } from 'lucide-react';
import { IconDotsVertical } from '@tabler/icons-react';
import { type ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { isSameDay } from 'date-fns';
import { toast } from 'sonner';
import Link from 'next/link';

import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenu
} from '@/lib/components/ui/dropdown-menu';
import {
  updateAppointmentStatus,
  deleteAppointments,
  deleteAppointment
} from '@/private/appointments/page';
import {
  hasPermission,
  formatTime,
  threshold,
  getDate,
  hasRole,
  action
} from '@/lib/utils';
import { DragHandle, DataTable } from '@/lib/components/ui/data-table';
import { type BadgeVariant, Badge } from '@/lib/components/ui/badge';
import { Checkbox } from '@/lib/components/ui/checkbox';
import { Button } from '@/lib/components/ui/button';
import Footer from '@/lib/components/footer';
import { env } from '@/lib/config';

type Row = {
  status: AppointmentStatus;
  patient: string;
  doctor: string;
  time: string;
  id: string;
  date: Date;
};

export default function Component(props: {
  user: Prisma.UserGetPayload<{
    include: { roles: { include: { permissions: true } } };
  }>;
  appointments: (Appointment & Row)[];
}) {
  const isAdmin = hasRole({ roles: props.user.roles, name: 'admin' });
  return (
    <div className='flex h-full flex-col gap-8 lg:mx-auto lg:w-10/12'>
      {hasPermission({
        name: 'view:appointments',
        roles: props.user.roles
      }) && (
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
                filterFn(row, columnId, value) {
                  return isSameDay(row.getValue(columnId), value);
                },
                cell({ row }) {
                  return <span>{getDate(row.original.date, false)}</span>;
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

function Menu(props: {
  user: Prisma.UserGetPayload<{
    include: { roles: { include: { permissions: true } } };
  }>;
  appointment: Row;
}) {
  const { status, date, time, id } = props.appointment;
  const confirmationForm = useForm();
  const cancellationForm = useForm();

  const isInFuture = threshold({
    diff: env.SESSION_EXPIRES_AT * 1000,
    date,
    time
  });

  const confirmAppointment = confirmationForm.handleSubmit(async () => {
    await action({
      async handler() {
        return await updateAppointmentStatus({ status: 'confirmed', id });
      },
      loading: 'Updating appointment.',
      data: undefined
    });
  });

  const cancelAppointment = cancellationForm.handleSubmit(async () => {
    await action({
      handler: async () =>
        await updateAppointmentStatus({
          status: AppointmentStatus.cancelled,
          id
        }),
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
        {hasRole({ roles: props.user.roles, name: 'admin' }) && (
          <DropdownMenuItem
            onClick={() => {
              toast.promise(deleteAppointment(id), {
                loading: 'Deleting appointment...',
                success: 'Deleted successfully.',
                error: error => error.message,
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
          hasPermission({
            name: 'cancel:appointment',
            roles: props.user.roles
          }) && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={cancellationForm.formState.isSubmitting}
              onClick={cancelAppointment}>
              <span>
                {cancellationForm.formState.isSubmitting
                  ? 'Updating...'
                  : 'Cancel'}
              </span>
              <X />
            </DropdownMenuItem>
          )}
        {isInFuture &&
          status === 'pending' &&
          hasPermission({
            name: 'confirm:appointment',
            roles: props.user.roles
          }) && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={confirmationForm.formState.isSubmitting}
              onClick={confirmAppointment}>
              <span>
                {confirmationForm.formState.isSubmitting
                  ? 'Updating...'
                  : 'Confirm'}
              </span>
              <Check />
            </DropdownMenuItem>
          )}
        {status === 'confirmed' &&
          hasPermission({ roles: props.user.roles, name: 'view:receipt' }) && (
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
              success: 'Deleted successfully.',
              loading: 'Deleting appointments',
              error: error => error.message,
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
