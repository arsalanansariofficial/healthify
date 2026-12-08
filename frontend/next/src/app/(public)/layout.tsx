import { Toaster } from '@/lib/components/ui/sonner';

export default async function Layout(props: { children: React.ReactNode }) {
  return (
    <>
      <main className='grid min-h-screen place-items-center px-8 py-4'>
        {props.children}
      </main>
      <Toaster position='top-center' />
    </>
  );
}
