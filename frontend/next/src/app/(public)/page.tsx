import Link from 'next/link';

export default function Page() {
  return (
    <section>
      <Link
        className='font-serif text-5xl font-semibold hover:underline hover:underline-offset-16'
        href={'/login'}>
        Healthify
      </Link>
    </section>
  );
}
