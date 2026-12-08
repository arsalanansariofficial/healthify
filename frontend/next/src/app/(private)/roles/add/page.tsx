'use server';

import Component from '@/app/(private)/roles/add/component';
import { roleSchema, type Model } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function addRole(params: Model['roleSchema']) {
  await prisma.role.create({ data: roleSchema.parse(params) });
  return 'Added successfully.';
}

export default async function Page() {
  return <Component />;
}
