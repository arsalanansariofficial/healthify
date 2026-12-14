'use client';

import { signOut } from 'next-auth/react';
import { useEffect } from 'react';

export default function Session(props: {
  children: React.ReactNode;
  expires: string;
}) {
  useEffect(() => {
    const timer = setTimeout(
      () => signOut({ redirectTo: '/login' }),
      new Date(props.expires).getTime() - Date.now()
    );
    return () => clearTimeout(timer);
  }, [props.expires]);

  return props.children;
}
