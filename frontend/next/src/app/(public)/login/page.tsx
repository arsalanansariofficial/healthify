'use server';

import Component from '@/public/login/component';

export default async function Page(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;
  if (error) throw new Error(error);
  return <Component />;
}
