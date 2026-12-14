'use server';

import { Suspense } from 'react';

import { type Payload, payload } from '@/lib/payload';
import { loginWithCredentials } from '@/lib/actions';
import Component from '@/public/login/component';
import { ApiError } from '@/lib/utils';

export async function login(params: {
  data: Payload['login'];
  redirectTo?: string;
}) {
  const result = payload.login.safeParse(params.data);
  if (!result.success) throw new ApiError({ message: 'Invalid inputs.' });
  return await loginWithCredentials(params);
}

export default async function Page() {
  return (
    <Suspense>
      <Component />
    </Suspense>
  );
}
