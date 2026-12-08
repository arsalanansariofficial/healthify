'use server';

import Component from '@/app/(private)/permissions/add/component';
import { permissionSchema, type Model } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addPermission(data: Model['permissionSchema']) {
  await prisma.permission.create({ data: permissionSchema.parse(data) });
  return 'Permission added successfully.';
}

export default async function Page() {
  return <Component />;
}
