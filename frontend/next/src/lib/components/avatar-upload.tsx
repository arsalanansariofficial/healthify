'use client';

import { User, X } from 'lucide-react';
import Image from 'next/image';

import { useFileUpload } from '@/lib/hooks/use-file-upload';
import { Button } from '@/lib/components/ui/button';
import { getFilePreview, cn } from '@/lib/utils';

export default function AvatarUpload(props: {
  onFileChange?: (file?: File | null) => void;
  defaultAvatar?: string;
  className?: string;
  maxSize?: number;
}) {
  const {
    maxSize = 2 * 1024 * 1024,
    defaultAvatar,
    onFileChange,
    className
  } = props;

  const [
    {
      files: [currentFile],
      isDragging
    },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      openFileDialog,
      getInputProps,
      handleDrop,
      removeFile
    }
  ] = useFileUpload({
    onFilesChange: ([file]) => {
      if (file && file.id !== 'image') onFileChange?.(file.file as File);
    },
    initialFiles: [
      getFilePreview({ attribute: 'image', url: defaultAvatar }).file
    ],
    accept: 'image/*',
    multiple: false,
    maxFiles: 1,
    maxSize
  });

  function handleRemove() {
    if (currentFile) removeFile(currentFile.id);
    onFileChange?.(null);
  }

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(
          'group/avatar bg-primary-foreground/70 relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-dashed transition-colors',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/20',
          currentFile?.preview && 'border-solid'
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onClick={openFileDialog}
        onDrop={handleDrop}>
        <input {...getInputProps()} className='sr-only' />
        {currentFile?.preview ? (
          <div className='relative h-full w-full'>
            <Image
              className='h-full w-full object-cover'
              src={currentFile.preview}
              alt='Avatar'
              unoptimized
              fill
            />
          </div>
        ) : (
          <div className='flex h-full w-full items-center justify-center'>
            <User className='text-muted-foreground size-6' />
          </div>
        )}
      </div>
      {currentFile && (
        <Button
          className='absolute end-0 top-0 size-6 rounded-full'
          aria-label='Remove avatar'
          onClick={handleRemove}
          variant='outline'
          type='button'
          size='icon'>
          <X className='size-3.5' />
        </Button>
      )}
    </div>
  );
}
