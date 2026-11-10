import { env } from '@/lib/utils';

export const UI = {
  FILE_UPLOADED: env('FILE_UPLOADED', '🎉 File uploaded successfully.'),
  FILE_REMOVED: env('FILE_REMOVED', '🎉 File removed successfully.'),
  DEFAULT_PROFILE_IMAGE: env('DEFAULT_PROFILE_IMAGE', '/user.jpeg'),
  UNIQUE_ERROR: env('UNIQUE_ERROR', '⚠️ Record already exists!')
} as const;
