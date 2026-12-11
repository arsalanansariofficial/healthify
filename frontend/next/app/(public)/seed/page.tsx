'use server';

import bcrypt from 'bcrypt-mini';

import Component from '@/(public)/seed/component';
import prisma from '~/prisma/prisma';

export async function seed() {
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

  return 'Database updated successfully.';
}

export default async function Page() {
  return <Component />;
}
