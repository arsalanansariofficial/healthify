import { env } from '@/lib/utils';

export const ADMIN = {
  EMAIL: env('DEFAULT_ROLE', 'admin.user@healthify.com'),
  PASSWORD: env('PASSWORD', 'admin.user'),
  NAME: env('NAME', 'Admin User')
} as const;
