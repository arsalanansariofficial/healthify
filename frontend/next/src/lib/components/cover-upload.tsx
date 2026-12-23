'use client';

import {
  type SetStateAction,
  type RefObject,
  type Dispatch,
  useEffect,
  useState
} from 'react';
import { CloudUpload, ImageIcon, Upload, XIcon } from 'lucide-react';
import Image from 'next/image';

import { useFileUpload } from '@/lib/hooks/use-file-upload';
import { Button } from '@/lib/components/ui/button';
import { getFilePreview, cn } from '@/lib/utils';

export default function CoverUpload(props: {
  setIsUploading?: Dispatch<SetStateAction<boolean>>;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onImageChange?: (file?: File | null) => void;
  className?: string;
  imageUrl?: string;
  maxSize?: number;
  accept?: string;
}) {
  const {
    maxSize = 5 * 1024 * 1024,
    accept = 'image/*',
    onImageChange,
    buttonRef,
    className,
    imageUrl
  } = props;

  const [
    {
      files: [coverImage],
      isDragging
    },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      openFileDialog,
      getInputProps,
      clearFiles,
      handleDrop
    }
  ] = useFileUpload({
    onFilesChange([file]) {
      if (!file) return onImageChange?.(null);

      if (file.id !== 'cover') onImageChange?.(file.file as File);
      if (buttonRef?.current) buttonRef.current.disabled = true;

      setImageLoading(true);
      setIsUploading(true);
      setUploadProgress(0);
      simulateUpload();
    },
    initialFiles: [getFilePreview({ attribute: 'cover', url: imageUrl }).file],
    multiple: false,
    maxFiles: 1,
    maxSize,
    accept
  });

  const [isUploading, setIsUploading] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const hasImage = coverImage && coverImage.preview;

  useEffect(() => {
    props.setIsUploading?.(isUploading);
  }, [isUploading, props]);

  function simulateUpload() {
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          if (buttonRef?.current) buttonRef.current.disabled = false;

          clearInterval(interval);
          setIsUploading(false);

          return 100;
        }

        const increment = Math.random() * 10 + 5;
        return Math.min(prev + increment, 100);
      });
    }, 200);
  }

  function removeCoverImage() {
    if (buttonRef?.current) buttonRef.current.disabled = false;

    setImageLoading(false);
    onImageChange?.(null);
    setIsUploading(false);
    setUploadProgress(0);
    clearFiles();
  }

  return (
    <div
      className={cn(
        'group border-border relative cursor-pointer overflow-hidden rounded-xl border transition-all duration-200',
        {
          'border-muted-foreground/25 bg-muted/30 hover:border-primary hover:bg-primary/5 border-dashed':
            !isDragging && !hasImage,
          'border-border bg-background hover:border-primary/50':
            !isDragging && hasImage,
          'border-primary bg-primary/5 border-dashed': isDragging
        },
        className
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}>
      <input {...getInputProps()} className='sr-only -z-10' />
      {hasImage && (
        <div className='relative h-full w-full'>
          {imageLoading && (
            <div className='bg-muted absolute inset-0 flex animate-pulse items-center justify-center'>
              <div className='text-muted-foreground flex flex-col items-center gap-2'>
                <ImageIcon className='size-5' />
                <span className='text-sm'>Loading image...</span>
              </div>
            </div>
          )}
          <div className='relative h-full w-full'>
            <Image
              className={cn(
                'h-full w-full object-cover transition-opacity duration-300',
                imageLoading ? 'opacity-0' : 'opacity-100'
              )}
              onError={() => setImageLoading(false)}
              onLoad={() => setImageLoading(false)}
              src={coverImage.preview as string}
              alt='Cover'
              unoptimized
              fill
            />
          </div>
          <div className='absolute inset-0 bg-black/0 transition-all duration-200 group-hover:bg-black/40' />
          <div className='absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
            <div className='flex gap-2'>
              <Button
                className='cursor-pointer bg-white/90 text-gray-900 hover:bg-white'
                onClick={openFileDialog}
                variant='secondary'
                type='button'
                size='sm'>
                <Upload />
                Change Cover
              </Button>
              <Button
                className='cursor-pointer'
                onClick={removeCoverImage}
                variant='destructive'
                type='button'
                size='sm'>
                <XIcon />
                Remove
              </Button>
            </div>
          </div>
          {isUploading && (
            <div className='absolute inset-0 flex items-center justify-center bg-black/40'>
              <div className='relative'>
                <svg className='size-16 -rotate-90' viewBox='0 0 64 64'>
                  <circle
                    className='text-white/20'
                    stroke='currentColor'
                    strokeWidth='4'
                    fill='none'
                    cx='32'
                    cy='32'
                    r='28'
                  />
                  <circle
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - uploadProgress / 100)}`}
                    className='text-white transition-all duration-300'
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    stroke='currentColor'
                    strokeLinecap='round'
                    strokeWidth='4'
                    fill='none'
                    cx='32'
                    cy='32'
                    r='28'
                  />
                </svg>
                <div className='absolute inset-0 flex items-center justify-center'>
                  <span className='text-sm font-medium text-white'>
                    {Math.round(uploadProgress)}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {!hasImage && (
        <div
          className='grid h-full place-items-center'
          onClick={openFileDialog}>
          <div className='bg-primary/10 rounded-full p-4'>
            <CloudUpload className='text-primary size-6' />
          </div>
        </div>
      )}
    </div>
  );
}
