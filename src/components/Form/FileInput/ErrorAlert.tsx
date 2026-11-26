import FileRejectionErrorAlert from '@components/FileRejectionErrorAlert';
import { DropzoneProps, FileRejection } from '@mantine/dropzone';
import { AcceptType } from './utils/fileUploadError';

export default function ErrorAlert({
  errors,
  DropzoneProps,
}: {
  errors: FileRejection[];
  DropzoneProps?: Omit<DropzoneProps, 'onDrop' | 'onReject'>;
}) {
  const fileErrors =
    errors
      ?.map((error) => {
        return error?.errors.map((e) => ({
          ...e,
          file: error.file,
        }));
      })
      .flat()
      .filter((err, i) => {
        if (err?.code === 'too-many-files' && i > 0) return false;
        return true;
      }) || [];

  if (fileErrors?.length === 0) return;

  return (
    <>
      <FileRejectionErrorAlert
        errors={fileErrors}
        fileOptions={{
          accept: DropzoneProps?.accept as AcceptType,
          maxSize: DropzoneProps?.maxSize,
          maxFiles: DropzoneProps?.maxFiles,
        }}
      />
    </>
  );
}
