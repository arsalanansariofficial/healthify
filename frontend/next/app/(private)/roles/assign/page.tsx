'use server';

import z from 'zod';

import Component from '@/app/(private)/roles/assign/component';
import { unstable_update as update, auth } from '@/auth';
import { userRolesSchema } from '@/lib/schemas';
import { catchErrors } from '@/lib/utils';
import prisma from '@/prisma/prisma';

export async function assignRoles(data: z.infer<typeof userRolesSchema>) {
  const result = userRolesSchema.safeParse(data);

  if (!result.success) return { message: 'Invalid inputs.', success: false };

  try {
    const session = await auth();

    const $user = await prisma.user.update({
      data: { roles: { set: result.data.roles.map(r => ({ id: r })) } },
      where: { id: result?.data?.id },
      include: { roles: true }
    });

    if (session?.user?.id === result.data.id)
      await update({ user: { ...session.user, ...$user } });

    return { message: 'Roles assigned successfully.', success: true };
  } catch (error) {
    return catchErrors(error as Error);
  }
}

export default async function Page(props: {
  searchParams: Promise<{ userId: string }>;
}) {
  const [users, roles, { userId }] = await Promise.all([
    prisma.user.findMany({ include: { roles: true } }),
    prisma.role.findMany(),
    props.searchParams
  ]);

  return <Component userId={userId} roles={roles} users={users} key={userId} />;
}
