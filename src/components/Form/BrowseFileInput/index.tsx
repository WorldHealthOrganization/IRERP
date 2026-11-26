import FileRejectionErrorAlert from '@components/FileRejectionErrorAlert';
import {
  Box,
  Button,
  FileButton,
  FileButtonProps,
  Group,
  InputWrapper,
  InputWrapperProps,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { isNotEmptyArray } from '@utils/array.utils';
import { omit } from '@utils/objectUtils';
import upload, { UploadOptions, UploadResponse } from '@utils/uploadFile';
import { ReactElement, useState } from 'react';
import { FileError } from 'react-dropzone-esm';
import BrowseFilePreview from './components/BrowseFilePreview';

export interface BrowseFileInputProps extends Omit<
  InputWrapperProps,
  'onChange' | 'value' | 'defaultValue'
> {
  onChange: (...args: unknown[]) => void;
  value?: UploadResponse | UploadResponse[] | null | undefined;
  defaultValue?: UploadResponse | UploadResponse[] | null | undefined;
  buttonLabel?: ReactElement | string;
  uploadPlaceholder?: string;
  multiple?: FileButtonProps['multiple'];
  accept?: FileButtonProps['accept'];
  maxSize?: number;
  maxFiles?: number;
}

export default function BrowseFileInput({
  onChange,
  buttonLabel,
  value,
  ...props
}: BrowseFileInputProps) {
  const [errors, setErrors] = useState<(FileError & { file: File })[]>([]);
  const [isFileUploading, setIsFileUploading] = useState<boolean>(false);
  const _currentValue = Array.isArray(value)
    ? value
    : (value as unknown as UploadResponse) &&
        (value as unknown as UploadResponse)?.file
      ? [value]
      : [];

  const hideInputField =
    !props?.multiple &&
    isNotEmptyArray(_currentValue) &&
    _currentValue?.length === 1;

  const maxFiles: number = props.maxFiles ?? __MAX_ACCEPTED_FILES__;
  const maxSize: number = props.maxSize ?? __MAX_ACCEPTED_FILE_SIZE__;

  const isDisabled =
    isFileUploading || (!!props?.multiple && _currentValue.length >= maxFiles);
  function handleUploadRejection(file: File | null) {
    if (!file) return true;

    const files = Array.isArray(file) ? file : [file];
    let rejected = false;

    const acceptedExts = props.accept
      ? props.accept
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

  return (
    <InputWrapper {...omit(props, ['defaultValue'])}>
      <Stack gap={rem(8)}>
        <BrowseFilePreview
          onChange={onChange}
          fieldValue={_currentValue as UploadResponse[]}
        />
        {!hideInputField && (
          <Group
            w="100%"
            wrap="nowrap"
            gap={0}
            h={rem(40)}
            bg="white"
            className="border border-[--mantine-color-gray-2] rounded-[--mantine-radius-lg] overflow-hidden"
          >
            <Box
              px="md"
              w="100%"
              flex={1}
              display="flex"
              className="text-nowrap overflow-hidden text-ellipsis"
            >
              <Text size="caption_l" fw={400} c="dimmed" truncate>
                {props?.uploadPlaceholder ?? 'add...'}
              </Text>
            </Box>

            <FileButton
              onChange={(file) => {
                setErrors([]);
                const isRejected = handleUploadRejection(file);
                if (isRejected) return;
                upload(
                  props?.multiple
                    ? (file as unknown as File[])
                    : ([file] as File[]),
                  {
                    onChange,
                    values: _currentValue,
                    multiple: props?.multiple,
                    setLoading: setIsFileUploading,
                    // setCurrentValue,
                    idsOnly: true,
                  } as UploadOptions,
                );
              }}
              {...props}
            >
              {(fileButtonProps) => (
                <Button
                  variant="subtle"
                  radius={0}
                  px="md"
                  fw={500}
                  h="100%"
                  fz="caption_l"
                  className="border border-l border-[--mantine-color-gray-2]"
                  disabled={isDisabled}
                  loading={isFileUploading}
                  {...fileButtonProps}
                >
                  {buttonLabel || 'Browse'}
                </Button>
              )}
            </FileButton>
          </Group>
        )}

        {!!errors.length && (
          <FileRejectionErrorAlert
            errors={errors?.filter((err, i) => {
              if (err?.code === 'too-many-files' && i > 0) return false;
              return true;
            })}
            fileOptions={{
              maxSize,
              accept: props.accept,
            }}
          />
        )}
      </Stack>
    </InputWrapper>
  );
}
