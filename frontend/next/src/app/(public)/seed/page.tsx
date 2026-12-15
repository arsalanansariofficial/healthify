'use server';

import bcrypt from 'bcrypt-mini';

import Component from '@/public/seed/component';
import prisma from '@/lib/prisma';

export async function seed() {
  try {
    await prisma.$transaction([
      prisma.user.create({
        data: {
          roles: {
            create: {
              permissions: {
                create: [
                  { name: 'view:access-control' },
                  { name: 'confirm:appointment' },
                  { name: 'update:specialities' },
                  { name: 'delete:specialities' },
                  { name: 'cancel:appointment' },
                  { name: 'update:appointment' },
                  { name: 'delete:appointment' },
                  { name: 'view:appointments' },
                  { name: 'view:specialities' },
                  { name: 'update:speciality' },
                  { name: 'delete:speciality' },
                  { name: 'view:permissions' },
                  { name: 'view:stats-cards' },
                  { name: 'view:healthcare' },
                  { name: 'view:dashboard' },
                  { name: 'view:doctors' },
                  { name: 'view:receipt' },
                  { name: 'view:users' },
                  { name: 'view:roles' },
                  { name: 'view:stats' }
                ]
              },
              name: 'admin'
            }
          },
          password: bcrypt.hashSync('admin.user', 10),
          email: 'admin.user@healthify.com',
          emailVerified: new Date(),
          name: 'admin'
        }
      }),
      prisma.role.create({
        data: {
          permissions: {
            connect: [
              { name: 'cancel:appointment' },
              { name: 'view:appointments' },
              { name: 'view:specialities' },
              { name: 'view:healthcare' },
              { name: 'view:dashboard' },
              { name: 'view:doctors' },
              { name: 'view:receipt' }
            ],
            create: [
              { name: 'view:stats-cards:user' },
              { name: 'view:stats:user' }
            ]
          },
          name: 'user'
        }
      }),
      prisma.role.create({
        data: {
          permissions: {
            connect: [
              { name: 'view:stats-cards:user' },
              { name: 'confirm:appointment' },
              { name: 'cancel:appointment' },
              { name: 'update:appointment' },
              { name: 'view:appointments' },
              { name: 'view:stats:user' },
              { name: 'view:dashboard' },
              { name: 'view:receipt' }
            ]
          },
          name: 'doctor'
        }
      })
    ]);
  } catch {
    return { message: 'Failed to seed database.' };
  }

  return 'Database updated successfully.';
}

export default async function Page() {
  return <Component />;
}
