import { env } from '@/lib/utils';

export const HTTP_MESSAGES = {
  SERVER_ERROR: env('SERVER_ERROR', '⚠️ Something went wrong!'),
  BAD_REQUEST: env('BAD_REQUEST', '⚠️ 400 Bad request!')
} as const;

export const HTTP_STATUS = {
  SERVER_ERROR: env('SERVER_ERROR', 500),
  BAD_REQUEST: env('BAD_REQUEST', 400),
  CREATED: env('CREATED', 201),
  OK: env('OK', 200)
} as const;
