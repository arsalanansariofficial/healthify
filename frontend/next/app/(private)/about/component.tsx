'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useWatch, useForm } from 'react-hook-form';
import rehypeHighlight from 'rehype-highlight';
import ReactMarkdown from 'react-markdown';
import { User } from '@prisma/client';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';

import {
  CardDescription,
  CardHeader,
  CardAction,
  CardTitle,
  Card
} from '@/components/ui/card';
import { TabsContent, TabsTrigger, TabsList, Tabs } from '@/components/ui/tabs';
import { FormControl, FormField, FormItem, Form } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import handler from '@/components/display-toast';
import { Button } from '@/components/ui/button';
import useHookForm from '@/hooks/use-hook-form';
import { updateBio } from '@/actions/user';
import { bioSchema } from '@/lib/schemas';
import { getDate } from '@/lib/utils';

export default function Component({
  user
}: {
  user: Pick<User, 'name' | 'bio' | 'id'>;
}) {
  const { handleSubmit } = useHookForm(
    handler,
    updateBio.bind(null, user.id as string) as (
      data: unknown
    ) => Promise<unknown>,
    true
  );

  const userForm = useForm({
    defaultValues: { bio: user.bio || String() },
    resolver: zodResolver(bioSchema)
  });

  function onError(errors: typeof userForm.formState.errors): void {
    if (errors.bio?.message)
      toast(<h2 className='text-destructive'>{errors.bio.message}</h2>, {
        description: <p className='text-destructive'>{getDate()}</p>,
        position: 'top-center'
      });
  }
  const { bio } = useWatch({ control: userForm.control });

  return (
    <Tabs defaultValue='write' className='h-full'>
      <Card>
        <CardHeader>
          <CardTitle>{user.name}</CardTitle>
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
              disabled={userForm.formState.isSubmitting}
              className='cursor-pointer'
              form='bio-form'
              type='submit'>
              {userForm.formState.isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
      <Form {...userForm}>
        <form
          onSubmit={userForm.handleSubmit(handleSubmit, onError)}
          className='h-full space-y-2'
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
              control={userForm.control}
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
