'use server';

import Component from '~/app/(private)/permissions/add/component';
import { permissionSchema, type Model } from '~/lib/schemas';
import prisma from '~/prisma/prisma';

export async function addPermission(data: Model['permissionSchema']) {
  await prisma.permission.create({ data: permissionSchema.parse(data) });
  return 'Permission added successfully.';
}

export default async function Page() {
  return <Component />;
}
