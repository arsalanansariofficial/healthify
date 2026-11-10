import Component from '@/app/(private)/roles/assign/component';
import prisma from '@/lib/prisma';

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ userId: string }>;
}) {
  const [users, roles, { userId }] = await Promise.all([
    prisma.user.findMany({ include: { roles: true } }),
    prisma.role.findMany(),
    searchParams
  ]);

  return <Component userId={userId} roles={roles} users={users} key={userId} />;
}
