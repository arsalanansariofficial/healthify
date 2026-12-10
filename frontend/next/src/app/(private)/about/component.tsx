'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useWatch, useForm } from 'react-hook-form';
import rehypeHighlight from 'rehype-highlight';
import ReactMarkdown from 'react-markdown';
import { type User } from '@prisma/client';
import remarkGfm from 'remark-gfm';

import {
  CardDescription,
  CardHeader,
  CardAction,
  CardTitle,
  Card
} from '@/lib/components/ui/card';
import {
  TabsContent,
  TabsTrigger,
  TabsList,
  Tabs
} from '@/lib/components/ui/tabs';
import {
  FormControl,
  FormField,
  FormItem,
  Form
} from '@/lib/components/ui/form';
import { Textarea } from '@/lib/components/ui/textarea';
import { Button } from '@/lib/components/ui/button';
import { updateBio } from '@/private/about/page';
import { payload } from '@/lib/payload';
import { action } from '@/lib/utils';

export default function Component(props: { user: User }) {
  const form = useForm({
    defaultValues: { bio: props.user.bio || String() },
    resolver: zodResolver(payload.bio)
  });

  const handleSubmit = form.handleSubmit(async data => {
    await action({
      handler: async data => await updateBio({ id: props.user.id, data }),
      loading: 'Updating...',
      data
    });
  });

  const { bio } = useWatch({ control: form.control });

  return (
    <Tabs defaultValue='write' className='h-full'>
      <Card>
        <CardHeader>
          <CardTitle className='capitalize'>{props.user.name}</CardTitle>
          <CardDescription>
            Add a description about yourself in markdown, click save when
            you&apos;re done.
          </CardDescription>
          <TabsList>
            <TabsTrigger value='write'>Write</TabsTrigger>
            <TabsTrigger value='preview'>Preview</TabsTrigger>
          </TabsList>
          <CardAction>
            <Button
              disabled={form.formState.isSubmitting}
              className='cursor-pointer'
              form='bio-form'
              type='submit'>
              {form.formState.isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
      <Form {...form}>
        <form
          className='h-full space-y-2'
          onSubmit={handleSubmit}
          id='bio-form'>
          <TabsContent className='h-full' value='write'>
            <FormField
              render={({ field }) => (
                <FormItem className='h-full'>
                  <FormControl className='h-full'>
                    <Textarea
                      {...field}
                      className='h-full rounded-xl p-8 font-mono text-sm'
                      placeholder='Add something about you...'
                    />
                  </FormControl>
                </FormItem>
              )}
              control={form.control}
              name='bio'
            />
          </TabsContent>
          <TabsContent
            className='prose prose-neutral dark:prose-invert h-full max-w-none rounded-xl border p-8 shadow'
            value='preview'>
            <ReactMarkdown
              rehypePlugins={[rehypeHighlight]}
              remarkPlugins={[remarkGfm]}>
              {bio}
            </ReactMarkdown>
          </TabsContent>
        </form>
      </Form>
    </Tabs>
  );
}
