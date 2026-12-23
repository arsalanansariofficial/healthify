import Component from '@/private/roles/assign/component';
import prisma from '@/lib/prisma';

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
