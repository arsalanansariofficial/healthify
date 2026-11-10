import {
  setMinutes,
  setSeconds,
  isBefore,
  setHours,
  format,
  parse
} from 'date-fns';
import { type ClassValue, clsx } from 'clsx';
import { AuthError, User } from 'next-auth';
import { twMerge } from 'tailwind-merge';
import { titleCase } from 'moderndash';
import { Day } from '@prisma/client';

import { MESSAGES, DOMAIN, FILES, SMTP, UI } from '@/lib/constants';
import { FileMetadata } from '@/hooks/use-file-upload';

export function catchErrors(error: Error) {
  if (error.name === 'PrismaClientKnownRequestError')
    return { message: MESSAGES.SYSTEM.UNIQUE_ERROR, success: false };

  if (error.name === 'PrismaClientInitializationError')
    return { message: MESSAGES.SYSTEM.PRISMA_INIT_FAILED, success: false };

  if (error instanceof Error && 'code' in error)
    switch (error.code) {
      case 'ECONNECTION':
        return { message: SMTP.ERRORS.CONNECT_FAILED, success: false };
      case 'ETIMEDOUT':
        return { message: SMTP.ERRORS.TIMEOUT, success: false };
      case 'ENOENT':
        return { message: MESSAGES.FILE.NOT_FOUND, success: false };
      case 'ENOSPC':
        return { message: MESSAGES.FILE.SPACE_FULL, success: false };
      case 'EAUTH':
        return { message: SMTP.ERRORS.AUTH_FAILED, success: false };
      case 'EDNS':
        return { message: MESSAGES.USER.EMAIL_BOUNCED, success: false };
      default:
        return { message: MESSAGES.FILE.PERMISSION_DENIED, success: false };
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

    if (!currentValue) return false;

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

    return false;
  });
}

export function getFileErrorMessage(
  reason:
    | { file: FileMetadata | File; maxSize: string | number; name: 'size'; }
    | { maxFiles: string | number; name: 'count'; }
    | { file: FileMetadata | File; name: 'type'; }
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
        return { message: MESSAGES.AUTH.INVALID_CREDENTIALS, success: false };
      default:
        return { message: MESSAGES.SYSTEM.SERVER_ERROR, success: false };
    }

  throw error;
}

export function isPastByTime(date: string | Date, time: string, diff: number) {
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return isBefore(
    new Date(),
    new Date(
      setSeconds(
        setMinutes(setHours(date, hours), minutes),
        seconds
      ).getTime() - diff
    )
  );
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
  timings: { duration: number; time: string; id: string; day: Day; }[]
) {
  const timeSet = new Set();

  return timings.filter(item => {
    if (timeSet.has(item.time)) return false;
    timeSet.add(item.time);
    return true;
  });
}

export function env<T>(key: string, fallback: T) {
  const value = process.env[key];

  if (!value) return fallback;
  if (typeof fallback === 'number') return Number(value);
  if (typeof fallback === 'boolean') return value === 'true';

  return value;
}

export function getFilePreview(
  attribute: string,
  url = String(),
  size = FILES.FILE.MAX_SIZE,
  type = FILES.FILE.TYPE
) {
  return {
    file: { name: attribute, id: attribute, size, type, url },
    id: attribute,
    preview: url
  };
}

export function getImageUrl(hasOAuth: boolean, image?: string | null) {
  return `${hasOAuth ? image : `${DOMAIN.LOCAL}/api/upload`}${image ? `/${image}` : UI.DEFAULT_PROFILE_IMAGE}`;
}

export function hasPermission(permissions: User['permissions'], name: string) {
  return permissions
    ?.map(p => p.name.toLowerCase())
    .includes(name.toLowerCase());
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
