import rehypeHighlight from 'rehype-highlight';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Image from 'next/image';

import { DOMAIN } from '@/lib/constants';
import { getDate } from '@/lib/utils';
import prisma from '@/lib/prisma';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const doctor = await prisma.user.findUnique({
    where: { id: (await props.params).slug }
  });

  if (!doctor) notFound();

  const response = await fetch(`${DOMAIN.LOCAL}/api/upload/${doctor.bio}`);
  if (!response.ok) notFound();

  return (
    <section className='grid h-full grid-rows-[auto_auto_1fr] space-y-8 p-8 lg:mx-auto lg:w-10/12'>
      <header className='relative h-80 space-y-2'>
        <Image
          src={
            doctor.hasOAuth
              ? String(doctor.image)
              : `${DOMAIN.LOCAL}/api/upload/${doctor.image}`
          }
          className='aspect-video rounded-lg object-cover'
          alt='Post Image'
          unoptimized
          priority
          fill
        />
      </header>
      <main className='space-y-4'>
        <p className='text-muted-foreground text-xs capitalize'>
          {doctor.name} / {getDate(doctor.createdAt.toString())}
        </p>
      </main>
      <footer className='prose prose-neutral dark:prose-invert max-w-none font-serif'>
        <ReactMarkdown
          rehypePlugins={[rehypeHighlight]}
          remarkPlugins={[remarkGfm]}>
          {await response.text()}
        </ReactMarkdown>
      </footer>
    </section>
  );
}
