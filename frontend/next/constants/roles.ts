import { env } from '@/lib/utils';

export const ROLES = {
  DOCTOR: env('DOCTOR_ROLE', 'doctor'),
  ADMIN: env('ADMIN_ROLE', 'admin'),
  USER: env('DEFAULT_ROLE', 'user')
} as const;
