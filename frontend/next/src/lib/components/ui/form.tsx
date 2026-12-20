'use client';

import {
  type ControllerProps,
  type FieldValues,
  useFormContext,
  type FieldPath,
  FormProvider,
  useFormState,
  Controller
} from 'react-hook-form';
import { type ComponentProps, createContext, useContext, useId } from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { Slot } from '@radix-ui/react-slot';

import { Label } from '@/lib/components/ui/label';
import { cn } from '@/lib/utils';

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = { name: TName };

type FormItemContextValue = { id: string };

export const FormFieldContext = createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
);

const FormItemContext = createContext<FormItemContextValue>(
  {} as FormItemContextValue
);

export const Form = FormProvider;

export function useFormField() {
  const fieldContext = useContext(FormFieldContext);
  const itemContext = useContext(FormItemContext);

  const { getFieldState } = useFormContext();
  const { id } = itemContext;

  const formState = useFormState({ name: fieldContext.name });
  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext)
    throw new Error('useFormField should be used within <FormField>');

  return {
    id,
    ...fieldState,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    formItemId: `${id}-form-item`,
    name: fieldContext.name
  };
}

export function FormControl({ ...props }: ComponentProps<typeof Slot>) {
  const { formDescriptionId, formMessageId, formItemId, error } =
    useFormField();

  return (
    <Slot
      {...props}
      aria-describedby={
        error ? `${formDescriptionId} ${formMessageId}` : `${formDescriptionId}`
      }
      aria-invalid={Boolean(error)}
      data-slot='form-control'
      id={formItemId}
    />
  );
}

export function FormMessage({ className, ...props }: ComponentProps<'p'>) {
  const { formMessageId, error } = useFormField();

  const body = error ? String(error?.message ?? '') : props.children;
  if (!body) return null;

  return (
    <p
      {...props}
      className={cn('text-destructive text-sm', className)}
      data-slot='form-message'
      id={formMessageId}>
      {body}
    </p>
  );
}

export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
>({ ...props }: ControllerProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

export function FormLabel(props: ComponentProps<typeof LabelPrimitive.Root>) {
  const { formItemId, error } = useFormField();

  return (
    <Label
      {...props}
      className={cn('data-[error=true]:text-destructive', props.className)}
      data-error={Boolean(error)}
      data-slot='form-label'
      htmlFor={formItemId}
    />
  );
}

export function FormItem({ className, ...props }: ComponentProps<'div'>) {
  const id = useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div
        {...props}
        className={cn('grid gap-2', className)}
        data-slot='form-item'
      />
    </FormItemContext.Provider>
  );
}

export function FormDescription({ className, ...props }: ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField();

  return (
    <p
      {...props}
      className={cn('text-muted-foreground text-sm', className)}
      data-slot='form-description'
      id={formDescriptionId}
    />
  );
}
