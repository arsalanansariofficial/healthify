'use server';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/public/login/component';

export async function login(params: {
  data: Payload['login'];
  redirectTo?: string;
}) {
  const result = payload.login.safeParse(params.data);
  if (!result.success) return { message: 'Invalid inputs.' };
  return await loginWithCredentials(params);
}

export default async function Page(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;
  if (error) throw new Error(error);
  return <Component />;
}
