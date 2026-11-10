'use server';

import bcrypt from 'bcrypt-mini';

import { PERMISSIONS, MESSAGES, ADMIN, ROLES } from '@/lib/constants';
import { catchErrors } from '@/lib/utils';
import prisma from '@/lib/prisma';

export async function seed() {
  try {
    await prisma.user.create({
      data: {
        roles: {
          create: {
            permissions: { create: { name: PERMISSIONS.DEFAULT as string } },
            name: ROLES.ADMIN as string
          }
        },
        password: bcrypt.hashSync(ADMIN.PASSWORD as string, 10),
        email: ADMIN.EMAIL as string,
        name: ADMIN.NAME as string,
        emailVerified: new Date()
      }
    });

    return { message: MESSAGES.DATABASE.UPDATED, success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}
