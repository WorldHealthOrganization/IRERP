import { Alert, List, Text, rem } from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';
import { FileError } from 'react-dropzone-esm';
import {
  AcceptType,
  getCustomErrorMessage,
} from './Form/FileInput/utils/fileUploadError';

export default function FileRejectionErrorAlert({
  errors,
  fileOptions,
}: {
  errors: (FileError & { file: File })[];
  fileOptions: {
    maxSize?: number;
    maxFiles?: number;
    accept?: AcceptType;
  };
}) {
  return (
    <>
      <Alert
        mt={rem(6)}
        mb="md"
        color="red.2"
        title={
          <Text c={'red'} fw={500} size="xs">
            File Upload Error
          </Text>
        }
        icon={
          <IconAlertCircleFilled color="var(--mantine-color-red-6)" size={16} />
        }
        styles={{
          title: { color: 'red.7' },
        }}
      >
        <List fz="caption_l" c="red" listStyleType="disc">
          {errors?.map((error, i) => (
            <List.Item key={i} className="pr-4">
              <Text key={i} size="sm" c="red">
                {getCustomErrorMessage(
                  error?.file.name,
                  error?.code,
                  fileOptions,
                )}
              </Text>
            </List.Item>
          ))}
        </List>
      </Alert>
    </>
  );
}
