'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { Check } from 'lucide-react';

import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  Command
} from '@/components/ui/command';
import {
  PopoverContent,
  PopoverTrigger,
  Popover
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type CmdProps = {
  options: { value: string; label: string }[];
  setSelected: (value: string) => void;
  placeholder?: string;
  selected: string;
};

export default function CmdSelect(props: CmdProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [inputValue, setInputValue] = useState(String());
  const [triggerWidth, setTriggerWidth] = useState<undefined | number>();

  const filteredOptions = useMemo(
    () =>
      props.options.filter(option =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [inputValue, props.options]
  );

  useEffect(() => {
    updateWidth();
    function updateWidth() {
      if (triggerRef.current) setTriggerWidth(triggerRef.current.offsetWidth);
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <Button
          className='w-full items-center justify-between px-2 pb-2'
          variant='outline'
          ref={triggerRef}>
          {props.selected ? (
            <span className='truncate font-normal'>
              {props.options.find(opt => opt.value === props.selected)?.label}
            </span>
          ) : (
            <span className='text-primary/50 truncate font-normal'>
              {props.placeholder || 'Select option...'}
            </span>
          )}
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
            {filteredOptions.length === 0 && (
              <CommandEmpty>No options found.</CommandEmpty>
            )}
            {filteredOptions.map(option => {
              const isSelected = props.selected === option.value;
              return (
                <CommandItem
                  onSelect={() => {
                    setOpen(false);
                    props.setSelected(option.value);
                  }}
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
