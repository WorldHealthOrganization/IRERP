import FileRejectionErrorAlert from '@components/FileRejectionErrorAlert';
import {
  FileInput as MantineFileInput,
  FileInputProps as MantineFileInputProps,
  Stack,
  Text,
} from '@mantine/core';
import { validateFiles } from '@utils/files.utils';
import upload, { UploadOptions, UploadResponse } from '@utils/uploadFile';
import { useState } from 'react';
import { FileError } from 'react-dropzone-esm';
export type FileButtonInputProps = Omit<
  MantineFileInputProps,
  'value' | 'defaultValue'
> & {
  value: UploadResponse | null;
  defaultValue: UploadResponse | null;
  removeFile?: (file?: UploadResponse) => void;
  multiple?: MantineFileInputProps['multiple'];
  accept?: MantineFileInputProps['accept'];
  maxSize?: number;
  maxFiles?: number;
  arrformat?: boolean;
};

export default function FileButtonInput({
  error,
  id,
  value,
  arrformat: arrFormat = false,
  ...props
}: FileButtonInputProps) {
  const [errors, setErrors] = useState<(FileError & { file: File })[]>([]);
  const [isFileUploading, setIsFileUploading] = useState<boolean>(false);

  const maxFiles: number = props.maxFiles ?? __MAX_ACCEPTED_FILES__;
  const maxSize: number = props.maxSize ?? __MAX_ACCEPTED_FILE_SIZE__;

  const _currentValue = Array.isArray(value)
    ? value
    : (value as unknown as UploadResponse) &&
        (value as unknown as UploadResponse)?.file
      ? [value as unknown as UploadResponse]
      : [];

  const isDisabled =
    isFileUploading || (!!props?.multiple && _currentValue.length >= maxFiles);

  return (
    <Stack>
      <MantineFileInput
        {...(props as MantineFileInputProps)}
        disabled={isDisabled}
        value={value as unknown as File}
        onChange={(file) => {
          setErrors([]);
          const isRejected = validateFiles(
            file,
            setErrors,
            _currentValue,
            props,
          );
          if (isRejected) return;
          upload(
            props?.multiple ? (file as unknown as File[]) : ([file] as File[]),
            {
              onChange: props?.onChange,
              values: _currentValue,
              multiple: props?.multiple,
              setLoading: setIsFileUploading,
              idsOnly: arrFormat,
            } as UploadOptions,
          );
        }}
        valueComponent={() => {
          return (
            <Text size="caption_m" truncate>
              {Array.isArray(value)
                ? value
                    .map((file) => (file as unknown as UploadResponse)?.title)
                    .join(', ')
                : ((value as unknown as UploadResponse)?.title as string) ||
                  props.placeholder ||
                  'Select a file'}
            </Text>
          );
        }}
        error={error}
        key={id}
      />
      {!!errors.length && (
        <FileRejectionErrorAlert
          errors={errors?.filter((err, i) => {
            if (err?.code === 'too-many-files' && i > 0) return false;
            return true;
          })}
          fileOptions={{
            maxSize: maxSize,
            accept: props.accept,
          }}
        />
      )}
    </Stack>
  );
}
