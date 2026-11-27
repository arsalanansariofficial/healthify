'use server';

import { revalidatePath } from 'next/cache';
import { User } from 'next-auth';

import Component from '~/app/(private)/permissions/assign/component';
import { rolePermissionsSchema, Model } from '~/lib/schemas';
import { unstable_update as update, auth } from '~/auth';
import { catchErrors } from '~/lib/utils';
import prisma from '~/prisma/prisma';

export async function assignPermissions(
  params: Model['rolePermissionsSchema']
) {
  const { permissions, name } = params;
  const result = rolePermissionsSchema.safeParse({ permissions, name });

  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    const session = await auth();

    await prisma.role.update({
      data: { permissions: { set: permissions.map(p => ({ id: p })) } },
      where: { name }
    });

    const $user = await prisma.user.findUnique({
      include: { roles: { include: { permissions: true } } },
      where: { id: session?.user?.id }
    });

    await update({
      user: {
        ...session?.user,
        permissions: $user?.roles.flatMap(r => r.permissions)
      }
    });
    revalidatePath('/');
    return { message: 'Permissions assigned successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page(props: {
  searchParams: Promise<{ role: string }>;
}) {
  const permissions = await prisma.permission.findMany();
  const { role } = await props.searchParams;
  const session = await auth();

  const roles = await prisma.role.findMany({ include: { permissions: true } });

  const assigned = await prisma.permission.findMany({
    where: { roles: { some: { name: role } } }
  });

  return (
    <Component
      permissions={permissions.map(p => ({ label: p.name, value: p.id }))}
      assigned={role ? assigned.map(r => r.id) : []}
      user={session?.user as User}
      roles={roles}
      role={role}
      key={role}
    />
  );
}
