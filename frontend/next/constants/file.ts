import { env } from '@/lib/utils';

export const DIRECTORIES = { PUBLIC: env('PUBLIC', '/public') };

export const FILES = {
  PDF: {
    ACCEPT: 'application/pdf',
    MAX_SIZE: 2 * 1024 * 1024,
    TYPE: 'application/pdf',
    MAX_FILES: 10,
    ID: 'pdf'
  },
  COVER: {
    MAX_SIZE: 5 * 1024 * 1024,
    ACCEPT: 'image/*',
    TYPE: 'image/jpg',
    MAX_FILES: 1,
    ID: 'cover'
  },
  IMAGE: {
    MAX_SIZE: 2 * 1024 * 1024,
    ACCEPT: 'image/*',
    TYPE: 'image/jpg',
    MAX_FILES: 1,
    ID: 'image'
  },
  FILE: {
    MAX_SIZE: 2 * 1024 * 1024,
    TYPE: 'image/jpg',
    MAX_FILES: 5,
    ACCEPT: '*',
    ID: 'file'
  },
  UNITS: {
    SIZES: ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
    KILO_BYTE: 1024
  }
};
