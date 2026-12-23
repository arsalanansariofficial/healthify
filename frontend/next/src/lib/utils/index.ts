import type { File } from 'zod/v4/core';

import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { isBefore, format, parse, set } from 'date-fns';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { type User } from 'next-auth';
import { toast } from 'sonner';
import z from 'zod';

import type { FactoryResults } from '@/lib/types';

import { env } from '@/lib/config';

export function hasFormChanged<T extends Record<string, unknown>>(
  initialValues: T,
  currentValues: T
): boolean {
  return Object.keys(initialValues).some(key => {
    const initialValue = initialValues[key];
    const currentValue = currentValues[key];

    if (typeof currentValue === 'string')
      return currentValue.trim() !== String() && currentValue !== initialValue;

    if (typeof currentValue === 'number') return currentValue !== initialValue;

    if (Array.isArray(currentValue)) {
      if (!Array.isArray(initialValue)) return true;
      if (currentValue.length !== initialValue.length) return true;

      return currentValue.some((item, i) => {
        if (typeof item === 'object' && typeof initialValue[i] === 'object')
          return JSON.stringify(item) !== JSON.stringify(initialValue[i]);

        return item !== initialValue[i];
      });
    }

    if (typeof currentValue === 'object')
      return JSON.stringify(currentValue) !== JSON.stringify(initialValue);

    if (initialValue !== currentValue) return true;

    return false;
  });
}

export async function action<T>(params: {
  handler: (data: T) => Promise<unknown>;
  loading?: string;
  data: T;
}) {
  const request = params.handler(params.data).then(response => {
    if (Array.isArray(response)) throw new Error('Invalid inputs.');
    if (typeof response === 'string') return response;
    throw new Error((response as Error).message);
  });

  toast.promise(request, {
    error: error => error.message,
    success: message => message,
    loading: params.loading
  });

  return await request.catch(() => undefined);
}

export function getFilePreview(params: {
  attribute: string;
  size?: number;
  type?: string;
  url?: string;
}) {
  return {
    file: {
      size: params.size || 2 * 1024 * 1024,
      type: params.type || 'image/jpg',
      url: params.url || String(),
      name: params.attribute,
      id: params.attribute
    },
    id: params.attribute,
    preview: params.url
  };
}

export function formatChange(params: { previous: number; current: number }) {
  const { previous, current } = params;

  if (!previous && current > 0) return '+100%';
  if (!previous && !current) return '0%';

  const diff = ((current - previous) / previous) * 100;
  const sign = diff > 0 ? '+' : String();

  return `${sign}${diff.toFixed(1)}%`;
}

export function getImageUrl(params: {
  image?: string | null;
  hasOAuth: boolean;
}) {
  const result = z.url().trim().safeParse(params.image);

  if (result.success) return result.data;
  if (params.image) return `${env.BASE_URL}/api/upload/${params.image}`;

  return `${env.RESOURCE_URL}/resources/images/posts/about-me.jpeg`;
}

export function threshold(params: {
  date: string | Date;
  time: string;
  diff: number;
}) {
  const [hours, minutes, seconds] = params.time.split(':').map(Number);
  const target = set(params.date, { minutes, seconds, hours });
  return isBefore(Date.now(), target.getTime() - params.diff);
}

export function getDate(
  date: string | Date = new Date(),
  day = true,
  time = true
): string {
  if (!day) return format(date, 'MMMM dd, yyyy');
  if (!time) return format(date, 'EEEE, MMMM dd, yyyy');
  return format(date, 'EEEE, MMMM dd, yyyy h:mm a');
}

export function withoutDuplicates<T>(timings: T[]) {
  const timeSet = new Set();

  return timings.filter(item => {
    const slot = JSON.stringify(item);

    if (timeSet.has(slot)) return false;
    timeSet.add(slot);

    return true;
  });
}

export function toFactoryResults<T extends Record<string, () => unknown>>(
  params: T
) {
  return Object.fromEntries(
    Object.entries(params).map(([key, factory]) => [key, factory()])
  ) as FactoryResults<typeof params>;
}

export function hasPermission(params: { roles: User['roles']; name: string }) {
  return params.roles
    .flatMap(r => r.permissions.map(p => p.name))
    .includes(params.name);
}

export function catchErrors(e: unknown) {
  const error = e as Error;
  if (isRedirectError(error)) throw error;
  return { message: error.message };
}

export function hasRole(params: { roles: User['roles']; name: string }) {
  return params.roles.map(r => r.name).includes(params.name);
}

export function url(value?: string | File | null) {
  return value instanceof File ? URL.createObjectURL(value) : (value as string);
}

export function isFile(payload?: string | File | null): payload is File {
  return Boolean(payload && payload instanceof File);
}

export function formatTime(time: string) {
  return format(parse(time, 'HH:mm:ss', new Date()), 'hh:mm a');
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
