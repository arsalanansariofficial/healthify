'use server';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/public/login/component';

export async function login(data: Payload['login']) {
  const result = payload.login.safeParse(data);
  if (!result.success) return { message: result.error.message };
  return await loginWithCredentials({ data });
}

export default async function Page(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;
  if (error) throw new Error(error);
  return <Component />;
}
