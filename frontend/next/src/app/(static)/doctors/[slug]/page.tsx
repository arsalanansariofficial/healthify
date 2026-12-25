import rehypeHighlight from 'rehype-highlight';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import { readFile } from 'fs-extra';
import remarkGfm from 'remark-gfm';
import Image from 'next/image';

import { getImageUrl, getDate } from '@/lib/utils';
import { env } from '@/lib/config';
import prisma from '@/lib/prisma';

export default async function Page(props: {
  params: Promise<{ slug: string }>;
}) {
  const doctor = await prisma.user
    .findUniqueOrThrow({ where: { id: (await props.params).slug } })
    .then(async d => {
      const fileName = `${env.UPLOAD_DIR}/${d.bio?.split('/').pop()}`;
      return { ...d, bio: await readFile(fileName, { encoding: 'utf-8' }) };
    })
    .catch(notFound);

  return (
    <section className='grid h-full grid-rows-[auto_auto_1fr] space-y-8 p-8 lg:mx-auto lg:w-10/12'>
      <header className='relative h-80 space-y-2'>
        <Image
          src={getImageUrl({ hasOAuth: doctor.hasOAuth, image: doctor.image })}
          className='aspect-video rounded-lg object-cover'
          alt='Post Image'
          unoptimized
          priority
          fill
        />
      </header>
      <main className='space-y-4'>
        <p className='text-muted-foreground text-xs capitalize'>
          {doctor.name} / {getDate(doctor.createdAt)}
        </p>
      </main>
      <footer className='prose prose-neutral dark:prose-invert max-w-none font-serif'>
        <ReactMarkdown
          rehypePlugins={[rehypeHighlight]}
          remarkPlugins={[remarkGfm]}>
          {doctor.bio}
        </ReactMarkdown>
      </footer>
    </section>
  );
}
