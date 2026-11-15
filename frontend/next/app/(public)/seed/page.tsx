'use server';

import bcrypt from 'bcrypt-mini';

import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';

import Component from './component';

export async function seed() {
  try {
    await prisma.user.create({
      data: {
        roles: {
          create: {
            permissions: { create: { name: 'view:dashboard' } },
            name: 'admin'
          }
        },
        password: bcrypt.hashSync('admin.user', 10),
        email: 'admin.user@healthify.com',
        emailVerified: new Date(),
        name: 'admin'
      }
    });

    return { message: 'Database updated successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default function Page() {
  return <Component />;
}
