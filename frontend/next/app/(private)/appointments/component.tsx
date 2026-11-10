'use client';

import { AppointmentStatus, Appointment } from '@prisma/client';
import { Printer, Check, Trash, X } from 'lucide-react';
import { IconDotsVertical } from '@tabler/icons-react';
import { ColumnDef } from '@tanstack/react-table';
import { isSameDay } from 'date-fns';
import { User } from 'next-auth';
import { toast } from 'sonner';
import Link from 'next/link';

import {
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenu
} from '@/components/ui/dropdown-menu';
import {
  hasPermission,
  isPastByTime,
  catchErrors,
  formatTime,
  getDate,
  hasRole
} from '@/lib/utils';
import { deleteAppointments, deleteAppointment } from '@/actions/appointment';
import { DragHandle, DataTable } from '@/components/ui/data-table';
import { BadgeVariant, Badge } from '@/components/ui/badge';
import { updateAppointmentStatus } from '@/actions/user';
import { MESSAGES, DATES, ROLES } from '@/lib/constants';
import { Checkbox } from '@/components/ui/checkbox';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import Footer from '@/components/footer';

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
  const isAdmin = hasRole(props.user.roles, ROLES.ADMIN as string);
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
                  return row.original.status === AppointmentStatus.confirmed ? (
                    <Link href={`/appointments/${row.original.id}`}>
                      {row.original.id.slice(-5)}
                    </Link>
                  ) : (
                    row.original.id.slice(-5)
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

                  if (status === AppointmentStatus.pending) variant = 'outline';
                  if (status === AppointmentStatus.confirmed)
                    variant = 'secondary';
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

function Menu({ appointment, user }: { appointment: Row; user: User; }) {
  const { id: appointmentId, status, date, time } = appointment;
  const isInFuture = isPastByTime(
    date,
    time,
    (DATES.EXPIRES_AT as number) * 1000
  );

  const { handleSubmit: confirmAppointment, pending: validating } = useHookForm(
    handler,
    updateAppointmentStatus.bind(
      null,
      appointmentId,
      AppointmentStatus.confirmed
    )
  );

  const { handleSubmit: cancelAppointment, pending: cancelling } = useHookForm(
    handler,
    updateAppointmentStatus.bind(
      null,
      appointmentId,
      AppointmentStatus.cancelled
    )
  );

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
        {hasRole(user.roles, ROLES.ADMIN as string) && (
          <DropdownMenuItem
            onClick={async () => {
              toast.promise(deleteAppointment(appointmentId), {
                error(error) {
                  const { message } = catchErrors(error as Error);
                  return <span className='text-destructive'>{message}</span>;
                },
                success: MESSAGES.APPOINTMENT.DELETED,
                loading: 'Deleting appointment',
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
          (status === AppointmentStatus.pending ||
            status === AppointmentStatus.confirmed) &&
          hasPermission(user.permissions, 'cancel:appointment') && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={validating || cancelling}
              onClick={cancelAppointment}>
              <span>{cancelling ? 'Cancelling...' : 'Cancel'}</span>
              <X />
            </DropdownMenuItem>
          )}
        {isInFuture &&
          status === AppointmentStatus.pending &&
          hasPermission(user.permissions, 'confirm:appointment') && (
            <DropdownMenuItem
              className='flex cursor-pointer items-center justify-between gap-1'
              disabled={validating || cancelling}
              onClick={confirmAppointment}>
              <span>{validating ? 'Saving...' : 'Confirm'}</span>
              <Check />
            </DropdownMenuItem>
          )}
        {status === AppointmentStatus.confirmed &&
          hasPermission(user.permissions, 'view:receipt') && (
            <DropdownMenuItem>
              <Link
                className='flex w-full items-center justify-between gap-1'
                href={`/appointments/${appointmentId}/receipt`}>
                <span>Receipt</span>
                <Printer />
              </Link>
            </DropdownMenuItem>
          )}
        {status === AppointmentStatus.cancelled && (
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
              success: MESSAGES.APPOINTMENT.BULK_DELETED,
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
