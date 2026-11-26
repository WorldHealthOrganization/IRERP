import { FileError } from 'react-dropzone-esm';
import { UploadResponse } from './uploadFile';

export function validateFiles<T extends Record<string, unknown>>(
  file: File | null,
  setErrors: React.Dispatch<
    React.SetStateAction<(FileError & { file: File })[]>
  >,
  _currentValue: UploadResponse[] | [],
  props: T,
) {
  if (!file) return true;

  const maxFiles: number = (props.maxFiles ?? __MAX_ACCEPTED_FILES__) as number;
  const maxSize: number = (props.maxSize ??
    __MAX_ACCEPTED_FILE_SIZE__) as number;

  const files = Array.isArray(file) ? file : [file];
  let rejected = false;

  const acceptedExts = props.accept
    ? (props.accept as string)
        .split(',')
        .map((ext) => ext.trim().toLowerCase().replace(/^\./, ''))
        .filter(Boolean)
    : [];

  files.forEach((f) => {
    // Size check
    if (f.size > maxSize) {
      setErrors((prev) => [
        ...prev,
        {
          file: f,
          code: 'file-too-large',
          message: `The file "${f.name}" is too large. Maximum allowed size is ${
            maxSize / 1000000
          }MB.`,
        },
      ]);
      rejected = true;
    }

    // Type check
    if (acceptedExts.length > 0) {
      const fileExt = f.name.split('.').pop()?.toLowerCase();
      if (!fileExt || !acceptedExts.includes(fileExt)) {
        setErrors((prev) => [
          ...prev,
          {
            file: f,
            code: 'file-invalid-type',
            message: `The file "${f.name}" is not an accepted type. Allowed types: ${acceptedExts.join(
              ', ',
            )}.`,
          },
        ]);
        rejected = true;
      }
    }
  });

  // Check max files
  if (
    !!props?.multiple &&
    (Array.isArray(_currentValue) && !!_currentValue?.length
      ? _currentValue?.length + (file as unknown as File[])?.length > maxFiles
      : (file as unknown as File[])?.length > maxFiles)
  ) {
    setErrors((prev) => [
      ...prev,
      {
        file: file as File,
        code: 'too-many-files',
        message: `Too many files uploaded. Please upload no more than ${maxFiles} files.`,
      },
    ]);
    rejected = true;
  }

  return rejected;
}
