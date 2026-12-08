import Link from 'next/link';

import { Button } from '@/lib/components/ui/button';

export default async function Page(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;

  return (
    <section className='space-y-4 text-center'>
      <h1 className='text-xl font-bold'>{error}</h1>
      <Button>
        <Link href='/'>Home Page</Link>
      </Button>
    </section>
  );
}
