import { isBefore, format, parse, set } from 'date-fns';
import { AuthError, type User } from 'next-auth';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { titleCase } from 'moderndash';
import { Day } from '@prisma/client';
import { toast } from 'sonner';

import type { FileMetadata } from '@/lib/hooks/use-file-upload';

import { env } from '@/lib/config';

export class ApiError extends Error {
  constructor(config?: { message?: string; name?: string }) {
    super();
    const message = 'An unknown error occurred.';
    this.message = config?.message || message;

    if (env.NODE_ENV === 'production') this.message = message;
    this.name = config?.name || 'ApiError';
  }
}

export function catchErrors(error: Error) {
  if (error.name === 'PrismaClientKnownRequestError')
    return { message: 'Unique constraint violation.', success: false };

  if (error.name === 'PrismaClientInitializationError')
    return { message: 'Failed to initialize prisma client.', success: false };

  if (error instanceof Error && 'code' in error)
    switch (error.code) {
      case 'ECONNECTION':
        return { message: 'Could not connect to SMTP server!', success: false };
      case 'ETIMEDOUT':
        return { message: 'SMTP connection timed out!', success: false };
      case 'ENOENT':
        return { message: 'File not found.', success: false };
      case 'ENOSPC':
        return { message: 'Disk storage full.', success: false };
      case 'EAUTH':
        return {
          message: 'Authentication failed with SMTP server!',
          success: false
        };
      case 'EDNS':
        return { message: 'Email does not exist.', success: false };
      default:
        return { message: 'File permission denied.', success: false };
    }

  return { message: error.message, success: false };
}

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

export default async function action<T>(params: {
  handler: (data: T) => Promise<string>;
  loading?: string;
  error?: string;
  data: T;
}) {
  const config = {
    id: params.loading && toast.loading(params.loading),
    description: getDate()
  };

  try {
    toast.success(await params.handler(params.data), config);
    if (params.error) toast.error(params.error, config);
  } catch (e) {
    const error = e as Error;
    if (error.message === 'NEXT_REDIRECT') toast.dismiss(config.id);
    else toast.error(catchErrors(error).message, config);
  }
}

export function getFileErrorMessage(
  reason:
    | { file: FileMetadata | File; maxSize: string | number; name: 'size' }
    | { maxFiles: string | number; name: 'count' }
    | { file: FileMetadata | File; name: 'type' }
) {
  switch (reason.name) {
    case 'type':
      return `File "${reason.file.name}" is not an accepted file type.`;
    case 'size':
      return `File "${reason.file.name}" exceeds the maximum size of ${reason.maxSize}.`;
    default:
      return `You can only upload a maximum of ${reason.maxFiles} files.`;
  }
}

export function shortId(length = 5) {
  const numbers = '0123456789';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';

  const chars = upper + lower + numbers;
  const array = new Uint8Array(length);

  crypto.getRandomValues(array);
  return Array.from(array, x => chars[x % chars.length]).join('');
}

export function catchAuthError(error: Error) {
  if (error instanceof AuthError)
    switch (error.type) {
      case 'CredentialsSignin':
        return { message: 'Invalid credentials.', success: false };
      default:
        return { message: 'Something went wrong.', success: false };
    }

  throw error;
}

export function formatChange(current: number, previous: number) {
  if (!previous && !current) return '0%';
  if (!previous && current > 0) return '+100%';

  const diff = ((current - previous) / previous) * 100;
  const sign = diff > 0 ? '+' : String();

  return `${sign}${diff.toFixed(1)}%`;
}

export function getDate(date?: string, day = true, time = true): string {
  if (!day) return format(date || new Date(), 'MMMM dd, yyyy');
  if (!time) return format(date || new Date(), 'EEEE, MMMM dd, yyyy');
  return format(date || new Date(), 'EEEE, MMMM dd, yyyy h:mm a');
}

export function removeDuplicateTimes(
  timings: { duration: number; time: string; id: string; day: Day }[]
) {
  const timeSet = new Set();

  return timings.filter(item => {
    if (timeSet.has(item.time)) return false;
    timeSet.add(item.time);
    return true;
  });
}

export function threshold(date: string | Date, time: string, diff: number) {
  const [hours, minutes, seconds] = time.split(':').map(Number);
  const target = set(date, { minutes, seconds, hours });
  return isBefore(Date.now(), target.getTime() - diff);
}

export function getFilePreview(
  attribute: string,
  url = String(),
  size = 2 * 1024 * 1024,
  type = 'image/jpg'
) {
  return {
    file: { name: attribute, id: attribute, size, type, url },
    id: attribute,
    preview: url
  };
}

export function hasPermission(permissions: User['permissions'], name: string) {
  return permissions
    ?.map(p => p.name.toLowerCase())
    .includes(name.toLowerCase());
}

export function getImageUrl(hasOAuth: boolean, image?: string | null) {
  return `${hasOAuth ? image : `${env.BASE_URL}/api/upload`}${image ? `/${image}` : '/user.jpeg'}`;
}

export function hasRole(roles: User['roles'], name: string) {
  return roles?.map(r => r.name.toLowerCase()).includes(name.toLowerCase());
}

export function min(attribute: string, min: number) {
  return `${capitalize(attribute)} should be atleast ${min} characters.`;
}

export function exp(attribute: string, exp: string) {
  return `${capitalize(attribute)} should be in the format ${exp}.`;
}

export function toAbsoluteUrl(path: string): string {
  return `/${path.startsWith('/') ? path.slice(1) : path}`;
}

export function formatTime(time: string) {
  return format(parse(time, 'HH:mm:ss', new Date()), 'hh:mm a');
}

export function absoluteUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_APP_URL}${path}`;
}

export function required(attribute: string) {
  return `${capitalize(attribute)} should not be empty.`;
}

export function positive(attribute: string) {
  return `${capitalize(attribute)} should be positive.`;
}

export function ext(file: File) {
  return `${crypto.randomUUID()}.${file.type.split('/').pop()}`;
}

export function valid(attribute: string) {
  return `${capitalize(attribute)} should be valid.`;
}

export function capitalize(text: string) {
  return titleCase(String(text).toLowerCase());
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
