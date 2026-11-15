'use server';

import Component from '@/app/(private)/permissions/add/component';
import { permissionSchema, Model } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';

export async function addPermission(params: Model['permissionSchema']) {
  const result = permissionSchema.safeParse(params);
  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    await prisma.permission.create({ data: { name: result.data.name } });

    return {
      ...params,
      message: 'Permission added successfully.',
      success: true
    };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page() {
  return <Component />;
}
