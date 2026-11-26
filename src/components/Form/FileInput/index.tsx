import { InputWrapper, InputWrapperProps, Stack } from '@mantine/core';
import { DropzoneProps } from '@mantine/dropzone';
import { UploadResponse } from '@utils/uploadFile';
import { ReactElement } from 'react';
import FilePreview from './FilePreview';
import UploadDropzone from './UploadDropzone';

export interface FileInputProps extends Omit<
  InputWrapperProps,
  'onChange' | 'value' | 'defaultValue'
> {
  DropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
  onChange: (...args: unknown[]) => void;
  value?: UploadResponse | UploadResponse[] | null;
  isReplace?: boolean;
  defaultValue?: UploadResponse | null;
  buttonContent?: ReactElement | string;
  placeholderProps?: {
    height?: string | number;
    width?: string | number;
  };
  uploadPlaceholder?: string;
  fileSize?: string;
  arrformat?: boolean;
}
export default function FileInput({
  DropzoneProps,
  onChange,
  buttonContent,
  value,
  defaultValue,
  uploadPlaceholder,
  fileSize,
  ...props
}: FileInputProps) {
  const values = Array.isArray(value)
    ? value
    : value && value?.file
      ? [value]
      : [];

  return (
    <>
      <InputWrapper
        {...props}
        styles={(theme) => ({
          label: {
            marginBlockEnd: 'sm',
            width: '100%',
            ...(props?.styles && 'label' in props.styles
              ? props?.styles?.label
              : {}),
          },
          description: {
            marginBottom: theme.spacing.sm,
            ...(props?.styles && 'description' in props.styles
              ? props?.styles?.description
              : {}),
          },
        })}
      >
        <Stack gap="xs" w="100%">
          <FilePreview
            values={values as UploadResponse[] | null}
            options={props.placeholderProps}
            dropzoneProps={DropzoneProps}
            onChange={onChange}
          />
          <UploadDropzone
            dropzoneProps={DropzoneProps}
            values={values as UploadResponse[] | null}
            defaultValue={defaultValue}
            onChange={onChange}
            buttonContent={buttonContent}
            uploadPlaceholder={uploadPlaceholder}
            arrformat={props.arrformat}
            // Overlaps DropzoneProps.maxSize; kept for existing callers
            fileSize={fileSize}
          />
        </Stack>
      </InputWrapper>
    </>
  );
}
