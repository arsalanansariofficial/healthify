'use server';

import Component from '~/app/(private)/roles/add/component';
import { roleSchema, Model } from '~/lib/schemas';
import { catchErrors } from '~/lib/utils';
import prisma from '~/prisma/prisma';

export async function addRole(params: Model['roleSchema']) {
  const result = roleSchema.safeParse(params);
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.role.create({ data: { name: result.data.name } });
    return { ...params, message: 'Added successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  return <Component />;
}
