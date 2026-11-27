'use client';

import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { ChevronsUpDown, Check, X } from 'lucide-react';

import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  Command
} from '~/components/ui/command';
import {
  PopoverContent,
  PopoverTrigger,
  Popover
} from '~/components/ui/popover';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { cn } from '~/lib/utils';

type MultiSelectProps = {
  setSelectedValues: (values: string[]) => void;
  options: { value: string; label: string }[];
  selectedValues: string[];
  placeholder?: string;
};

export default function MultiSelect(props: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [inputValue, setInputValue] = useState(String());
  const [triggerWidth, setTriggerWidth] = useState<undefined | number>();

  const allValues = useMemo(
    () => props.options.map(opt => opt.value),
    [props.options]
  );

  const allSelected = useMemo(
    () => allValues.every(val => props.selectedValues.includes(val)),
    [allValues, props.selectedValues]
  );

  useEffect(() => {
    if (triggerRef.current) setTriggerWidth(triggerRef.current.offsetWidth);
  }, [props.selectedValues.length]);

  useEffect(() => {
    updateWidth();
    function updateWidth() {
      if (triggerRef.current) setTriggerWidth(triggerRef.current.offsetWidth);
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const removeSelected = useCallback(
    (value: string) => {
      props.setSelectedValues(
        props.selectedValues.filter(item => item !== value)
      );
    },
    [props]
  );

  const toggleSelectAll = useCallback(() => {
    if (allSelected) return props.setSelectedValues([]);
    props.setSelectedValues(allValues);
  }, [allSelected, allValues, props]);

  const filteredOptions = useMemo(
    () =>
      props.options.filter(option =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [inputValue, props.options]
  );

  const toggleSelection = useCallback(
    (value: string) => {
      if (props.selectedValues.includes(value))
        return props.setSelectedValues(
          props.selectedValues.filter(item => item !== value)
        );

      props.setSelectedValues([...props.selectedValues, value]);
    },
    [props]
  );

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <Button
          className='flex h-full min-w-[200px] items-center justify-between px-2 pb-2'
          variant='outline'
          ref={triggerRef}>
          <div className='flex flex-wrap gap-1'>
            {props.selectedValues.length === 0 && (
              <span className='truncate font-normal text-gray-500'>
                {props.placeholder || 'Select options...'}
              </span>
            )}
            {props.selectedValues.length > 0 &&
              props.selectedValues.map(val => (
                <Badge
                  className='flex items-center gap-1 rounded-md bg-gray-200 px-2 py-1 text-black capitalize dark:bg-gray-700 dark:text-white'
                  key={val}>
                  {props.options.find(opt => opt.value === val)?.label}
                  <div
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        removeSelected(val);
                      }
                    }}
                    onClick={e => {
                      e.stopPropagation();
                      removeSelected(val);
                    }}
                    className='ml-1 cursor-pointer text-red-500 hover:text-red-700'>
                    <X className='h-3 w-3' />
                  </div>
                </Badge>
              ))}
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        style={{ width: triggerWidth }}
        className='p-0'
        align='start'>
        <Command>
          <CommandInput
            onValueChange={setInputValue}
            placeholder='Search...'
            value={inputValue}
          />
          <CommandList>
            <CommandItem onSelect={toggleSelectAll}>
              <div className='flex items-center'>
                <Check
                  className={cn('mr-2 h-4 w-4 opacity-0', {
                    'opacity-100': allSelected
                  })}
                />
                {allSelected ? 'Deselect All' : 'Select All'}
              </div>
            </CommandItem>
            {filteredOptions.length === 0 && (
              <CommandEmpty>No options found.</CommandEmpty>
            )}
            {filteredOptions.length > 0 &&
              filteredOptions.map(option => {
                const isSelected = props.selectedValues.includes(option.value);
                return (
                  <CommandItem
                    onSelect={() => toggleSelection(option.value)}
                    className='capitalize'
                    key={option.value}>
                    <div className='flex items-center'>
                      <Check
                        className={cn('mr-2 h-4 w-4 opacity-0', {
                          'opacity-100': isSelected
                        })}
                      />
                      {option.label}
                    </div>
                  </CommandItem>
                );
              })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
