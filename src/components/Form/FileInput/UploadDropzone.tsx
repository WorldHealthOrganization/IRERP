import { Button, Chip, Loader, rem, Stack, Text } from '@mantine/core';
import { Dropzone, DropzoneProps, FileRejection } from '@mantine/dropzone';
import {
  IconAlertCircle,
  IconCloudUpload,
  IconFileUpload,
  IconUpload,
} from '@tabler/icons-react';
import { isEmptyArray, isNotEmptyArray } from '@utils/array.utils';
import upload, { UploadResponse } from '@utils/uploadFile';
import { ReactElement, useState } from 'react';
import ErrorAlert from './ErrorAlert';
import { isDocument } from './utils/checkFileType';

interface UploadDropzoneProps {
  dropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
  values?: UploadResponse[] | null;
  defaultValue?: UploadResponse | null;
  onChange: (...args: unknown[]) => void;
  buttonContent?: ReactElement | string;
  uploadPlaceholder?: string;
  arrformat?: boolean;
  fileSize?: string;
}
export default function UploadDropzone({
  dropzoneProps,
  values,
  defaultValue,
  onChange,
  buttonContent,
  uploadPlaceholder,
  arrformat,
  fileSize,
}: UploadDropzoneProps) {
  const _maxFiles: number =
    isNotEmptyArray(values) && Array.isArray(values)
      ? Math.max(0, (dropzoneProps?.maxFiles || 5) - values.length)
      : dropzoneProps?.maxFiles || 5;

  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<FileRejection[]>([]);
  const canShowUploadButton = Array.isArray(values) && values?.length > 0;

  const isNotDoc =
    values?.length === 1 && !isDocument(values[0]?.file as string);
  const shouldShowDropzone =
    (isNotEmptyArray(values) &&
      // need to show dropzone when field can upload multiple files
      dropzoneProps?.multiple &&
      ((Array.isArray(values) && values?.length > 1) || isNotDoc)) ||
    isEmptyArray(values);

  if (!shouldShowDropzone) return;

  return (
    <>
      <Stack gap={rem(0)}>
        <Dropzone
          loading={loading}
          onDrop={(files) => {
            setErrors([]);

            upload(files, {
              values,
              onChange,
              multiple: dropzoneProps?.multiple,
              setLoading,
              idsOnly: arrformat,
            });
          }}
          unstyled={canShowUploadButton}
          onReject={(err) => {
            setErrors(err);
          }}
          maxSize={5 * 1024 ** 2}
          p={canShowUploadButton ? '' : 'xs'}
          maxFiles={_maxFiles}
          {...dropzoneProps}
        >
          {canShowUploadButton ? (
            <Button
              title={values?.length === 5 ? 'You can upload only 5 files.' : ''}
              disabled={
                loading || dropzoneProps?.disabled || values?.length === 5
              }
              size="sm"
              leftSection={
                loading ? (
                  <Loader size={16} color="white" />
                ) : (
                  <IconUpload size={16} />
                )
              }
            >
              {loading ? 'Uploading' : buttonContent || 'Upload File'}
            </Button>
          ) : (
            <Stack
              justify="center"
              align="center"
              gap="md"
              style={{ pointerEvents: 'none' }}
            >
              <Dropzone.Accept>
                <IconUpload
                  size={52}
                  color="var(--mantine-color-blue-6)"
                  stroke={1.5}
                />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <Stack align="center" gap={rem(8)}>
                  <IconAlertCircle
                    size={56}
                    color="var(--mantine-color-red-7)"
                    stroke={1.5}
                  />
                  {/* <Text size="sm" style={{ textAlign: 'center' }}>
                    Please select a valid file type and ensure it meets the size
                    limit.
                  </Text> */}
                </Stack>
              </Dropzone.Reject>
              <Dropzone.Idle>
                {values?.[0]?.id || defaultValue?.id ? (
                  <Stack align="center" justify="center">
                    <IconFileUpload
                      size={64}
                      color="var(--mantine-color-primary-filled)"
                      stroke={1.5}
                    />
                    <Chip defaultChecked>{values?.[0]?.title}</Chip>
                  </Stack>
                ) : (
                  <IconCloudUpload
                    size={64}
                    color="var(--mantine-color-gray-4)"
                    stroke={1.5}
                  />
                )}
              </Dropzone.Idle>

              <Stack gap={0} align="center">
                <Text ta="center" fz="caption_l" c="dimmed">
                  Drag and drop or click to upload
                </Text>
                <Text size="sm" c="dimmed" fz="caption_m">
                  {uploadPlaceholder ? uploadPlaceholder : 'PDF, DOCX.'} {` `}
                  {fileSize ? fileSize : 'Max size: 5 MB'}
                </Text>
                <Button
                  disabled={dropzoneProps?.disabled}
                  size="sm"
                  my="sm"
                  leftSection={<IconUpload size={16} />}
                >
                  {buttonContent || 'Upload ID'}
                </Button>
              </Stack>
            </Stack>
          )}
        </Dropzone>
        <ErrorAlert errors={errors} DropzoneProps={dropzoneProps} />
      </Stack>
    </>
  );
}
