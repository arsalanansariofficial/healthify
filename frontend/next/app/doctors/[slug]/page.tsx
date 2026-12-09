import rehypeHighlight from 'rehype-highlight';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Image from 'next/image';

import Footer from '@/components/footer';
import Header from '@/components/header';
import { DOMAIN } from '@/lib/constants';
import { getDate } from '@/lib/utils';
import prisma from '@/lib/prisma';
import { auth } from '@/auth';

export default async function Page({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const [session, doctor] = await Promise.all([
    auth(),
    prisma.user.findUnique({ where: { id: (await params).slug } })
  ]);

  if (!session?.user || !doctor) notFound();

  const response = await fetch(`${DOMAIN.LOCAL}/api/upload/${doctor.bio}`);
  if (!response.ok) notFound();

  return (
    <>
      <Header user={session.user} />
      <section className='grid h-full grid-rows-[auto_auto_1fr] space-y-8 py-8 lg:mx-auto lg:w-10/12'>
        <header className='relative h-80 space-y-2'>
          <Image
            src={`${doctor.hasOAuth ? '' : `${DOMAIN.LOCAL}/api/upload/`}${doctor.image}`}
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
        <Footer />
      </section>
    </>
  );
}
