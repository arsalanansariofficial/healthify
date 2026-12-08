'use server';

import Component from '@/app/(private)/roles/assign/component';
import { unstable_update as update, auth } from '@/lib/auth';
import { userRolesSchema, type Model } from '@/lib/payload';
import prisma from '@/lib/prisma';

export async function assignRoles(data: Model['userRolesSchema']) {
  const { roles, id } = userRolesSchema.parse(data);
  const session = await auth();

  const user = await prisma.user.update({
    data: { roles: { set: roles.map(r => ({ id: r })) } },
    include: { roles: true },
    where: { id }
  });

  if (session?.user?.id === id)
    await update({ user: { ...session.user, ...user } });

  return 'Roles assigned successfully.';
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
