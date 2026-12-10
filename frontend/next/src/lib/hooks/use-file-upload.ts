'use client';

import {
  type InputHTMLAttributes,
  type ChangeEvent,
  type DragEvent,
  useState,
  type Ref,
  useRef
} from 'react';

export type FileUploadActions = {
  getInputProps: (
    props?: InputHTMLAttributes<HTMLInputElement>
  ) => InputHTMLAttributes<HTMLInputElement> & { ref: Ref<HTMLInputElement> };
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleDragEnter: (e: DragEvent<HTMLElement>) => void;
  handleDragLeave: (e: DragEvent<HTMLElement>) => void;
  handleDragOver: (e: DragEvent<HTMLElement>) => void;
  handleDrop: (e: DragEvent<HTMLElement>) => void;
  addFiles: (files: FileList | File[]) => void;
  removeFile: (id: string) => void;
  openFileDialog: () => void;
  clearErrors: () => void;
  clearFiles: () => void;
};

export type FileUploadOptions = {
  onFilesAdded?: (addedFiles: FileWithPreview[]) => void;
  onFilesChange?: (files: FileWithPreview[]) => void;
  onError?: (errors: string[]) => void;
  initialFiles?: FileMetadata[];
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  accept?: string;
};

export type FileMetadata = {
  name: string;
  size: number;
  type: string;
  url: string;
  id: string;
};

export type FileUploadState = {
  files: FileWithPreview[];
  isDragging: boolean;
  errors: string[];
};

export type FileWithPreview = {
  file: FileMetadata | File;
  preview?: string;
  id: string;
};

export function useFileUpload(
  options: FileUploadOptions = {}
): [FileUploadState, FileUploadActions] {
  const {
    maxFiles = Number.POSITIVE_INFINITY,
    maxSize = Number.POSITIVE_INFINITY,
    initialFiles = [],
    multiple = false,
    onFilesChange,
    accept = '*',
    onFilesAdded,
    onError
  } = options;

  const [state, setState] = useState<FileUploadState>({
    files: initialFiles.map(file => ({ preview: file.url, id: file.id, file })),
    isDragging: false,
    errors: []
  });

  const inputRef = useRef<HTMLInputElement>(null);

  function validateFile(file: FileMetadata | File) {
    if (file instanceof File && file.size > maxSize)
      return getFileErrorMessage({
        maxSize: formatBytes(maxSize),
        name: 'size',
        file
      });

    if (accept !== '*') {
      const acceptedTypes = accept.split(',').map(type => type.trim());
      const fileType = file instanceof File ? file.type || String() : file.type;
      const fileExtension = `.${file instanceof File ? file.name.split('.').pop() : file.name.split('.').pop()}`;

      const isAccepted = acceptedTypes.some(type => {
        if (type.startsWith('.'))
          return fileExtension.toLowerCase() === type.toLowerCase();

        if (type.endsWith(`/${'*'}`)) {
          const [baseType] = type.split('/');
          return fileType.startsWith(`${baseType}/`);
        }

        return fileType === type;
      });

      if (!isAccepted) return getFileErrorMessage({ name: 'type', file });
    }

    return null;
  }

  function createPreview(file: FileMetadata | File) {
    if (file instanceof File) return URL.createObjectURL(file);
    return file.url;
  }

  function generateUniqueId(file: FileMetadata | File) {
    return file instanceof File ? ext(file) : file.id;
  }

  function clearFiles() {
    for (const file of state.files)
      if (
        file.preview &&
        file.file instanceof File &&
        file.file.type.startsWith(`${'image'}/`)
      )
        URL.revokeObjectURL(file.preview);

    if (inputRef.current) inputRef.current.value = String();

    setState(prev => ({ ...prev, errors: [], files: [] }));
    onFilesChange?.([]);
  }

  function addFiles(newFiles: FileList | File[]) {
    if (!newFiles || newFiles.length === 0) return;

    const newFilesArray = Array.from(newFiles);
    const errors: string[] = [];

    setState(prev => ({ ...prev, errors: [] }));

    if (!multiple) clearFiles();

    if (
      multiple &&
      maxFiles !== Number.POSITIVE_INFINITY &&
      state.files.length + newFilesArray.length > maxFiles
    ) {
      errors.push(getFileErrorMessage({ name: 'count', maxFiles }));
      onError?.(errors);
      setState(prev => ({ ...prev, errors }));
      return;
    }

    const validFiles: FileWithPreview[] = [];

    for (const file of newFilesArray) {
      if (multiple) {
        const isDuplicate = state.files.some(
          existingFile =>
            existingFile.file.name === file.name &&
            existingFile.file.size === file.size
        );

        if (isDuplicate) return;
      }

      if (file.size > maxSize) {
        errors.push(
          getFileErrorMessage({
            maxSize: formatBytes(maxSize),
            name: 'size',
            file
          })
        );
        continue;
      }

      const error = validateFile(file);
      if (error) errors.push(error);

      if (!error)
        validFiles.push({
          preview: createPreview(file),
          id: generateUniqueId(file),
          file
        });
    }

    if (validFiles.length) {
      const newFiles = multiple ? [...state.files, ...validFiles] : validFiles;
      onFilesAdded?.(validFiles);

      setState(prev => ({ ...prev, files: newFiles, errors }));
      onFilesChange?.(newFiles);
    }

    if (errors.length) {
      onError?.(errors);
      setState(prev => ({ ...prev, errors }));
    }

    if (inputRef.current) inputRef.current.value = String();
  }

  function removeFile(id: string) {
    const fileToRemove = state.files.find(file => file.id === id);

    if (
      fileToRemove &&
      fileToRemove.file.type.startsWith(`${'image'}/`) &&
      fileToRemove.file instanceof File &&
      fileToRemove.preview
    )
      URL.revokeObjectURL(fileToRemove.preview);

    const newFiles = state.files.filter(file => file.id !== id);
    setState(prev => ({ ...prev, files: newFiles, errors: [] }));
    onFilesChange?.(newFiles);
  }

  function clearErrors() {
    setState(prev => ({ ...prev, errors: [] }));
  }

  function handleDragEnter(e: DragEvent<HTMLElement>) {
    e.stopPropagation();
    e.preventDefault();
    setState(prev => ({ ...prev, isDragging: true }));
  }

  function handleDragLeave(e: DragEvent<HTMLElement>) {
    e.stopPropagation();
    e.preventDefault();

    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setState(prev => ({ ...prev, isDragging: false }));
  }

  function handleDragOver(e: DragEvent<HTMLElement>) {
    e.stopPropagation();
    e.preventDefault();
  }

  function handleDrop(e: DragEvent<HTMLElement>) {
    e.stopPropagation();
    e.preventDefault();

    setState(prev => ({ ...prev, isDragging: false }));
    if (inputRef.current?.disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length)
      return multiple
        ? addFiles(e.dataTransfer.files)
        : addFiles([e.dataTransfer.files[0]!]);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0)
      addFiles(
        Array.from(e.target.files).map(
          file => new File([file], ext(file), file)
        )
      );
  }

  function openFileDialog() {
    if (inputRef.current) inputRef.current.click();
  }

  function getInputProps(props: InputHTMLAttributes<HTMLInputElement> = {}) {
    return {
      ...props,
      onChange: handleFileChange,
      ref: inputRef,
      type: 'file',
      accept
    };
  }

  return [
    state,
    {
      handleFileChange,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      openFileDialog,
      getInputProps,
      clearErrors,
      clearFiles,
      handleDrop,
      removeFile,
      addFiles
    }
  ];
}

export function getFileErrorMessage(
  reason:
    | { file: FileMetadata | File; maxSize: string | number; name: 'size' }
    | { maxFiles: string | number; name: 'count' }
    | { file: FileMetadata | File; name: 'type' }
) {
  switch (reason.name) {
    case 'type':
      return `File "${reason.file.name}" is not an accepted file type.`;
    case 'size':
      return `File "${reason.file.name}" exceeds the maximum size of ${reason.maxSize}.`;
    default:
      return `You can only upload a maximum of ${reason.maxFiles} files.`;
  }
}

export function formatBytes(bytes: number, decimals = 2): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const dm = decimals < 0 ? 0 : decimals;
  const k = 1024;

  if (!bytes) return `${bytes} ${sizes}`;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Number.parseFloat((bytes / k ** i).toFixed(dm)) + sizes[i]!;
}

export function ext(file: File) {
  return `${crypto.randomUUID()}.${file.type.split('/').pop()}`;
}
