'use server';

import Component from '@/private/roles/assign/component';
import { type Payload, payload } from '@/lib/payload';
import { update, auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function assignRoles(data: Payload['userRoles']) {
  const result = payload.userRoles.safeParse(data);
  if (!result.success) return { message: 'Invalid inputs' };
  const { roles, id } = result.data;

  const session = await auth();

  const user = await prisma.user.update({
    include: { roles: { include: { permissions: true } } },
    data: { roles: { set: roles.map(r => ({ id: r })) } },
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
