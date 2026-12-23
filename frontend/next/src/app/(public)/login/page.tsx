'use server';

import { type Payload, payload } from '@/lib/payload';
import Component from '@/public/login/component';
import { catchErrors } from '@/lib/utils';
import { signIn } from '@/lib/auth';

export async function login(data: Payload['login']) {
  try {
    await payload.login.parseAsync(data);
    return await signIn('credentials', { redirectTo: '/dashboard', ...data });
  } catch (error) {
    return catchErrors(error);
  }
}

export default async function Page(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;
  if (error) throw new Error(error);
  return <Component />;
}
