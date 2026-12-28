'use client';

import {
  FileSpreadsheetIcon,
  FileArchiveIcon,
  HeadphonesIcon,
  RefreshCwIcon,
  TriangleAlert,
  FileTextIcon,
  CloudUpload,
  ImageIcon,
  VideoIcon,
  Download,
  Trash2,
  Upload
} from 'lucide-react';
import {
  type SetStateAction,
  type RefObject,
  type Dispatch,
  useEffect,
  useState
} from 'react';
import Link from 'next/link';

import {
  type FileWithPreview,
  type FileMetadata,
  useFileUpload,
  formatBytes
} from '@/lib/hooks/use-file-upload';
import {
  TableHeader,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Table
} from '@/lib/components/ui/table';
import {
  AlertDescription,
  AlertContent,
  AlertTitle,
  AlertIcon,
  Alert
} from '@/lib/components/ui/alert';
import { Button } from '@/lib/components/ui/button';
import { Badge } from '@/lib/components/ui/badge';
import { getFilePreview, cn } from '@/lib/utils';

interface TableUploadProps {
  onUploadProgress?: Dispatch<SetStateAction<boolean>>;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  onFilesChange?: (files: File[]) => void;
  simulateUpload?: boolean;
  canUpload?: boolean;
  canDelete?: boolean;
  multiple?: boolean;
  className?: string;
  maxFiles?: number;
  maxSize?: number;
  files?: string[];
  accept?: string;
}

interface FileUploadItem extends FileWithPreview {
  status: 'uploading' | 'completed' | 'error';
  progress: number;
  error?: string;
}

export default function TableUpload({
  maxSize = 2 * 1024 * 1024,
  simulateUpload = true,
  onUploadProgress,
  canDelete = true,
  canUpload = true,
  multiple = true,
  maxFiles = 10,
  onFilesChange,
  accept = '*',
  files = [],
  buttonRef,
  className
}: TableUploadProps) {
  const defaultFiles = files.map(file =>
    getFilePreview({
      url: toAbsoluteUrl(`/api/upload/${file}`),
      type: 'application/pdf',
      size: 2 * 1024 * 1024,
      attribute: file
    })
  );

  function defaultUploadFiles() {
    return defaultFiles.map(f => ({
      ...f,
      status: 'completed' as const,
      progress: 100
    }));
  }

  const [uploadFiles, setUploadFiles] =
    useState<FileUploadItem[]>(defaultUploadFiles);

  const [
    { isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      openFileDialog,
      getInputProps,
      clearFiles,
      handleDrop,
      removeFile
    }
  ] = useFileUpload({
    onFilesChange(newFiles) {
      const newUploadFiles = newFiles.map(file => {
        if (!simulateUpload)
          return { ...file, status: 'completed' as const, progress: 100 };

        const existingFile = uploadFiles.find(
          existing => existing.id === file.id
        );

        return existingFile
          ? { ...existingFile, ...file }
          : { ...file, status: 'uploading' as const, progress: 0 };
      });
      setUploadFiles(newUploadFiles);
      onFilesChange?.(newUploadFiles.map(f => f.file as File));
      if (buttonRef?.current) buttonRef.current.disabled = true;
      if (simulateUpload && onUploadProgress) onUploadProgress(true);
    },
    initialFiles: defaultFiles.map(f => f.file),
    maxFiles,
    multiple,
    maxSize,
    accept
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const newFiles = uploadFiles.map(file => {
        if (file.status !== 'uploading') return file;

        const increment = Math.random() * 15 + 5;
        const newProgress = Math.min(file.progress + increment, 100);

        if (newProgress >= 100)
          return { ...file, status: 'completed' as const, progress: 100 };

        return { ...file, progress: newProgress };
      });

      if (newFiles.every(f => f.progress >= 100)) {
        if (buttonRef?.current) buttonRef.current.disabled = false;
        if (onUploadProgress) onUploadProgress(false);
      }

      setUploadFiles(newFiles);
    }, 500);

    return () => clearInterval(interval);
  }, [buttonRef, onUploadProgress, simulateUpload, uploadFiles]);

  const isUploading = uploadFiles.some(file => file.status === 'uploading');

  useEffect(() => {
    onUploadProgress?.(isUploading);
  }, [isUploading, onUploadProgress]);

  function removeUploadFile(fileId: string) {
    setUploadFiles(prev => prev.filter(file => file.id !== fileId));
    removeFile(fileId);
    if (buttonRef?.current) buttonRef.current.disabled = false;
    if (onUploadProgress) onUploadProgress(false);
  }

  function retryUpload(fileId: string) {
    if (buttonRef?.current) buttonRef.current.disabled = true;
    if (onUploadProgress) onUploadProgress(true);
    setUploadFiles(prev =>
      prev.map(file =>
        file.id === fileId
          ? {
              ...file,
              status: 'uploading' as const,
              error: undefined,
              progress: 0
            }
          : file
      )
    );
  }

  function getFileIcon(file: FileMetadata | File) {
    const type = file instanceof File ? file.type : file.type;
    if (type.startsWith('image/')) return <ImageIcon className='size-4' />;
    if (type.startsWith('video/')) return <VideoIcon className='size-4' />;
    if (type.startsWith('audio/')) return <HeadphonesIcon className='size-4' />;
    if (type.includes('pdf')) return <FileTextIcon className='size-4' />;
    if (type.includes('word') || type.includes('doc'))
      return <FileTextIcon className='size-4' />;
    if (type.includes('excel') || type.includes('sheet'))
      return <FileSpreadsheetIcon className='size-4' />;
    if (type.includes('zip') || type.includes('rar'))
      return <FileArchiveIcon className='size-4' />;
    return <FileTextIcon className='size-4' />;
  }

  function getFileTypeLabel(file: FileMetadata | File) {
    const type = file instanceof File ? file.type : file.type;
    if (type.startsWith('image/')) return 'Image';
    if (type.startsWith('video/')) return 'Video';
    if (type.startsWith('audio/')) return 'Audio';
    if (type.includes('pdf')) return 'PDF';
    if (type.includes('word') || type.includes('doc')) return 'Word';
    if (type.includes('excel') || type.includes('sheet')) return 'Excel';
    if (type.includes('zip') || type.includes('rar')) return 'Archive';
    if (type.includes('json')) return 'JSON';
    if (type.includes('text')) return 'Text';
    return 'File';
  }

  return (
    <div className={cn('w-full space-y-4', className)}>
      <div
        className={cn(
          'relative rounded-lg border border-dashed p-6 text-center transition-colors',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-muted-foreground/50'
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}>
        <input {...getInputProps()} className='sr-only' multiple />
        <div className='flex flex-col items-center gap-4'>
          <div
            className={cn(
              'bg-muted flex h-12 w-12 items-center justify-center rounded-full transition-colors',
              isDragging
                ? 'border-primary bg-primary/10'
                : 'border-muted-foreground/25',
              canUpload && 'cursor-pointer'
            )}
            onClick={canUpload ? openFileDialog : undefined}>
            <Upload className='text-muted-foreground h-5 w-5' />
          </div>
          <p className='text-muted-foreground text-xs'>
            Maximum file size: {formatBytes(maxSize)}, Maximum files:
            {maxFiles}
          </p>
        </div>
      </div>
      {uploadFiles.length > 0 && (
        <div className='space-y-4'>
          <div className='flex items-center justify-between'>
            {canUpload && canDelete && (
              <h3 className='text-sm font-medium'>
                Files ({uploadFiles.length})
              </h3>
            )}
            <div className='flex gap-2'>
              {canUpload && (
                <Button
                  onClick={openFileDialog}
                  variant='outline'
                  type='button'
                  size='sm'>
                  <CloudUpload />
                  Add files
                </Button>
              )}
              {canDelete && (
                <Button
                  onClick={() => {
                    clearFiles();
                    if (buttonRef?.current) buttonRef.current.disabled = false;
                    if (onUploadProgress) onUploadProgress(false);
                  }}
                  variant='outline'
                  type='button'
                  size='sm'>
                  <Trash2 />
                  Remove all
                </Button>
              )}
            </div>
          </div>
          <div className='rounded-lg border'>
            <Table>
              <TableHeader>
                <TableRow className='text-xs'>
                  <TableHead className='h-9'>Name</TableHead>
                  <TableHead className='h-9'>Type</TableHead>
                  <TableHead className='h-9'>Size</TableHead>
                  <TableHead className='h-9 w-[100px] text-end'>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploadFiles.map(fileItem => (
                  <TableRow key={fileItem.id}>
                    <TableCell className='py-2 ps-1.5'>
                      <div className='flex items-center gap-1'>
                        <div
                          className={cn(
                            'text-muted-foreground/80 relative flex size-8 shrink-0 items-center justify-center'
                          )}>
                          {fileItem.status === 'uploading' ? (
                            <div className='relative'>
                              <svg
                                className='size-8 -rotate-90'
                                viewBox='0 0 32 32'>
                                <circle
                                  className='text-muted-foreground/20'
                                  stroke='currentColor'
                                  strokeWidth='2'
                                  fill='none'
                                  cx='16'
                                  cy='16'
                                  r='14'
                                />
                                <circle
                                  strokeDashoffset={`${2 * Math.PI * 14 * (1 - fileItem.progress / 100)}`}
                                  className='text-primary transition-all duration-300'
                                  strokeDasharray={`${2 * Math.PI * 14}`}
                                  stroke='currentColor'
                                  strokeLinecap='round'
                                  strokeWidth='2'
                                  fill='none'
                                  cx='16'
                                  cy='16'
                                  r='14'
                                />
                              </svg>
                              <div className='absolute inset-0 flex items-center justify-center'>
                                {getFileIcon(fileItem.file)}
                              </div>
                            </div>
                          ) : (
                            <div className='not-[]:size-8 flex items-center justify-center'>
                              {getFileIcon(fileItem.file)}
                            </div>
                          )}
                        </div>
                        <p className='flex items-center gap-1 text-sm font-medium'>
                          <span className='max-w-12 truncate sm:max-w-none'>
                            {fileItem.file.name}
                          </span>
                          <span>
                            {fileItem.status === 'error' && (
                              <Badge variant='destructive'>Error</Badge>
                            )}
                          </span>
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className='py-2'>
                      <Badge className='text-xs' variant='secondary'>
                        {getFileTypeLabel(fileItem.file)}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-muted-foreground py-2 text-sm'>
                      {formatBytes(fileItem.file.size)}
                    </TableCell>
                    <TableCell className='py-2 pe-1'>
                      <div
                        className={cn('flex items-center gap-1 px-2', {
                          'justify-end': !canDelete
                        })}>
                        {fileItem.preview && (
                          <Button
                            variant='secondary'
                            className='size-8'
                            type='button'
                            size='icon'
                            asChild>
                            <Link href={fileItem.preview} target='_blank'>
                              <Download className='size-3.5' />
                            </Link>
                          </Button>
                        )}
                        {fileItem.status === 'error' ? (
                          <Button
                            className='text-destructive/80 hover:text-destructive size-8'
                            onClick={() => retryUpload(fileItem.id)}
                            variant='secondary'
                            type='button'
                            size='icon'>
                            <RefreshCwIcon className='size-3.5' />
                          </Button>
                        ) : (
                          canDelete && (
                            <Button
                              onClick={() => removeUploadFile(fileItem.id)}
                              variant='secondary'
                              className='size-8'
                              type='button'
                              size='icon'>
                              <Trash2 className='size-3.5' />
                            </Button>
                          )
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
      {errors.length > 0 && (
        <Alert variant='destructive' appearance='light' className='mt-5'>
          <AlertIcon>
            <TriangleAlert />
          </AlertIcon>
          <AlertContent>
            <AlertTitle>File upload error(s)</AlertTitle>
            <AlertDescription>
              {errors.map((error, index) => (
                <p className='last:mb-0' key={index}>
                  {error}
                </p>
              ))}
            </AlertDescription>
          </AlertContent>
        </Alert>
      )}
    </div>
  );
}

export function toAbsoluteUrl(path: string) {
  return `/${path.startsWith('/') ? path.slice(1) : path}`;
}
