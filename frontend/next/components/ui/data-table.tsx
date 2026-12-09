'use client';

import {
  type ColumnFiltersState,
  getFacetedUniqueValues,
  getPaginationRowModel,
  type VisibilityState,
  getFilteredRowModel,
  getFacetedRowModel,
  getSortedRowModel,
  type SortingState,
  getCoreRowModel,
  type ColumnDef,
  useReactTable,
  flexRender,
  type Row
} from '@tanstack/react-table';
import {
  type UniqueIdentifier,
  type DragEndEvent,
  KeyboardSensor,
  closestCenter,
  MouseSensor,
  TouchSensor,
  DndContext,
  useSensors,
  useSensor
} from '@dnd-kit/core';
import {
  IconLayoutColumns,
  IconChevronsRight,
  IconGripVertical,
  IconChevronsLeft,
  IconChevronRight,
  IconChevronDown,
  IconChevronLeft
} from '@tabler/icons-react';
import {
  verticalListSortingStrategy,
  SortableContext,
  useSortable,
  arrayMove
} from '@dnd-kit/sortable';
import React, { useEffect, ReactNode, useState, useMemo, useId } from 'react';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CalendarIcon } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';

import {
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenu
} from '@/components/ui/dropdown-menu';
import {
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  Table
} from '@/components/ui/table';
import {
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
  Select
} from '@/components/ui/select';
import {
  PopoverContent,
  PopoverTrigger,
  Popover
} from '@/components/ui/popover';
import { TabsContent, Tabs } from '@/components/ui/tabs';
import { TimePicker } from '@/components/time-picker';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getDate } from '@/lib/utils';

export function DataTable<T extends { id: string }>(props: {
  filterConfig: {
    type?: 'number' | 'text' | 'date' | 'time';
    placeholder: string;
    id: string;
  }[];
  columns: ColumnDef<T>[];
  button?: ReactNode;
  data: T[];
}) {
  const sortableId = useId();
  const [data, setData] = useState(() => props.data);

  const [rowSelection, setRowSelection] = useState({});
  const [sorting, setSorting] = useState<SortingState>([]);

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  const dataIds = useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data]
  );

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  );

  const table = useReactTable({
    state: {
      columnVisibility,
      columnFilters,
      rowSelection,
      pagination,
      sorting
    },
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getRowId: row => row.id.toString(),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    enableRowSelection: true,
    columns: props.columns,
    data
  });

  const [filterValues, setFilterValues] = useState(() =>
    props.filterConfig.reduce(
      (acc, filter) => {
        acc[filter.id] =
          (table.getColumn(filter.id)?.getFilterValue() as string) ?? String();
        return acc;
      },
      {} as Record<string, string | Date>
    )
  );

  const [debouncedFilterValues] = useDebounce(filterValues, 300);

  useEffect(() => {
    Object.entries(debouncedFilterValues).forEach(([id, value]) => {
      table.getColumn(id)?.setFilterValue(value);
    });
  }, [debouncedFilterValues, table]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id)
      setData(data => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(data, oldIndex, newIndex);
      });
  }

  return (
    <Tabs
      className='w-full flex-col justify-start gap-6'
      defaultValue='outline'>
      <div className='flex justify-between gap-2'>
        <div className='grid auto-cols-auto grid-flow-col gap-2'>
          {props.filterConfig.map(filter => {
            const value = filterValues[filter.id] ?? '';

            if (filter.type && filter.type === 'time')
              return (
                <TimePicker
                  onChange={val =>
                    setFilterValues(prev => ({ ...prev, [filter.id]: val }))
                  }
                  value={value as string}
                  key={filter.id}
                />
              );

            if (filter.type && filter.type === 'date')
              return (
                <Popover key={filter.id}>
                  <PopoverTrigger asChild>
                    <Button
                      className='data-[empty=true]:text-muted-foreground flex justify-between text-left font-normal'
                      data-empty={!value}
                      variant='outline'>
                      {value && format(value, 'PPP')}
                      {!value && <span>Pick a date</span>}
                      <CalendarIcon />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-auto p-0'>
                    <Calendar
                      onSelect={value =>
                        setFilterValues(prev => ({
                          ...prev,
                          [filter.id]: getDate(value?.toString())
                        }))
                      }
                      selected={value as Date}
                      mode='single'
                    />
                    <Button
                      onClick={() =>
                        setFilterValues(prev => ({ ...prev, [filter.id]: '' }))
                      }
                      className='w-full text-red-500'
                      variant='ghost'
                      size='sm'>
                      Clear
                    </Button>
                  </PopoverContent>
                </Popover>
              );

            return (
              <Input
                onChange={e =>
                  setFilterValues(prev => ({
                    ...prev,
                    [filter.id]: e.target.value
                  }))
                }
                value={(filterValues[filter.id] as string) ?? ''}
                placeholder={filter.placeholder}
                className='max-w-sm'
                name={filter.id}
                key={filter.id}
              />
            );
          })}
        </div>
        <div className='flex items-center gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className='h-full' variant='outline' size='sm'>
                <IconLayoutColumns />
                <span className='hidden lg:inline'>Customize Columns</span>
                <span className='lg:hidden'>Columns</span>
                <IconChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-56' align='end'>
              {table
                .getAllColumns()
                .filter(
                  column =>
                    typeof column.accessorFn !== 'undefined' &&
                    column.getCanHide()
                )
                .map(column => (
                  <DropdownMenuCheckboxItem
                    onCheckedChange={value =>
                      column.toggleVisibility(Boolean(value))
                    }
                    checked={column.getIsVisible()}
                    className='capitalize'
                    key={column.id}>
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {props.button}
        </div>
      </div>
      <TabsContent
        className='relative flex flex-col gap-4 overflow-auto'
        value='outline'>
        <div className='overflow-hidden rounded-lg border'>
          <DndContext
            modifiers={[restrictToVerticalAxis]}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}>
            <Table>
              <TableHeader className='bg-muted sticky top-0 z-10'>
                {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <TableHead colSpan={header.colSpan} key={header.id}>
                        {!header.isPlaceholder &&
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className='**:data-[slot=table-cell]:first:w-8'>
                {table.getRowModel().rows?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={props.columns.length}
                      className='text-center'>
                      No results.
                    </TableCell>
                  </TableRow>
                )}
                {table.getRowModel().rows?.length > 0 && (
                  <SortableContext
                    strategy={verticalListSortingStrategy}
                    items={dataIds}>
                    {table.getRowModel().rows.map(row => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                )}
              </TableBody>
            </Table>
          </DndContext>
        </div>
        <div className='px-4- flex items-center justify-between'>
          <div className='text-muted-foreground hidden flex-1 text-sm lg:flex'>
            {table.getFilteredSelectedRowModel().rows.length} of&nbsp;
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className='flex w-full items-center gap-8 lg:w-fit'>
            <div className='hidden items-center gap-2 lg:flex'>
              <Label className='text-sm font-medium' htmlFor='rows-per-page'>
                Rows per page
              </Label>
              <Select
                onValueChange={value => {
                  table.setPageSize(Number(value));
                }}
                value={`${table.getState().pagination.pageSize}`}>
                <SelectTrigger id='rows-per-page' className='w-20' size='sm'>
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side='top'>
                  {[10, 20, 30, 40, 50].map(pageSize => (
                    <SelectItem value={`${pageSize}`} key={pageSize}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='flex w-fit items-center justify-center text-sm font-medium'>
              Page {table.getState().pagination.pageIndex + 1} of&nbsp;
              {table.getPageCount()}
            </div>
            <div className='ml-auto flex items-center gap-2 lg:ml-0'>
              <Button
                className='hidden h-8 w-8 p-0 lg:flex'
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.setPageIndex(0)}
                variant='outline'>
                <span className='sr-only'>Go to first page</span>
                <IconChevronsLeft />
              </Button>
              <Button
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
                className='size-8'
                variant='outline'
                size='icon'>
                <span className='sr-only'>Go to previous page</span>
                <IconChevronLeft />
              </Button>
              <Button
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
                className='size-8'
                variant='outline'
                size='icon'>
                <span className='sr-only'>Go to next page</span>
                <IconChevronRight />
              </Button>
              <Button
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className='hidden size-8 lg:flex'
                variant='outline'
                size='icon'>
                <span className='sr-only'>Go to last page</span>
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}

export function DraggableRow<T extends { id: string }>(props: { row: Row<T> }) {
  const { row } = props;
  const { isDragging, setNodeRef, transition, transform } = useSortable({
    id: row.original.id
  });

  return (
    <TableRow
      className='relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80'
      style={{ transform: CSS.Transform.toString(transform), transition }}
      data-state={row.getIsSelected() && 'selected'}
      data-dragging={isDragging}
      ref={setNodeRef}>
      {row.getVisibleCells().map(cell => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function DragHandle({ id }: { id: string }) {
  const { attributes, listeners } = useSortable({ id });

  return (
    <Button
      size='icon'
      {...listeners}
      {...attributes}
      className='text-muted-foreground size-7 hover:bg-transparent'
      variant='ghost'>
      <IconGripVertical className='text-muted-foreground size-3' />
      <span className='sr-only'>Drag to reorder</span>
    </Button>
  );
}
