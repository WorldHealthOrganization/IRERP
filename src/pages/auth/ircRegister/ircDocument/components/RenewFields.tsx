import { RootState } from '@/redux/store';
import { IrcDocument } from '@/validations/irc.validation';
import { TFormElementsOf } from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { Box, Flex, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { UploadResponse } from '@utils/uploadFile';
import { format } from 'date-fns';
import { useSelector } from 'react-redux';
import FormGeneratorWithIrcEditWrapper from '../../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../../components/IrcFormElements';

function PreviousFile({ files }: { files: UploadResponse[] }) {
  return (
    <Stack>
      {files?.map((item) => (
        <Flex
          justify="space-between"
          className="border-b border-dashed border-b-[--mantine-color-gray-3] pb-2"
          key={item?.id}
        >
          <Text size="caption_l" c="dimmed">
            {item?.title}
          </Text>
          <Text size="caption_m" c="dimmed">
            Uploaded on{' '}
            {format(new Date(item?.created_at as string), 'MMM dd, yyyy')}
          </Text>
        </Flex>
      ))}
    </Stack>
  );
}

export default function RenewFields({
  form,
}: {
  form: UseFormReturnType<IrcDocument>;
}) {
  const myActiveIrc = useSelector((state: RootState) => state.irc.myActiveIrc);

  const commitment_letters: UploadResponse[] = (
    myActiveIrc?.renewal_commitment_letter || []
  ).concat(myActiveIrc?.supporting_document?.commitment_letter || []);

  const paymentProofs: UploadResponse[] = (
    myActiveIrc?.renewal_payment_proof || []
  ).concat(myActiveIrc?.supporting_document?.payment_proof || []);

  const settings = usePlatformSettings();
  const uploadedFiles = form?.values?.renewal?.payment_proof;
  const hasFiles =
    uploadedFiles &&
    ((Array.isArray(uploadedFiles) && uploadedFiles.length > 0) ||
      (typeof uploadedFiles === 'object' &&
        Object.keys(uploadedFiles).length > 0));

  return (
    <Stack>
      <IrcFormElements
        elementProps={
          {
            id: 'commitment_letter',
            type: 'file',
            label: (
              <Translation tkey="ircRegisterDocument.step.commitment_letter.label" />
            ),
            DropzoneProps: {
              multiple: true,
              accept: {
                'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
              },
              className: 'bg-[var(--mantine-color-orange-1)]',
            },
            buttonContent: (
              <Translation tkey="ircRegisterDocument.step.commitment_letter.button" />
            ),
            description: (
              <Translation tkey="ircRegisterDocument.step.commitment_letter.description" />
            ),
            ...form.getInputProps('renewal.commitment_letter'),
          } as TFormElementsOf<'file'>
        }
      />

      <PreviousFile files={commitment_letters} />

      <FormGeneratorWithIrcEditWrapper isSection sectionName="payment_proof">
        <Stack gap={rem(16)}>
          <Box>
            <IrcFormElements
              elementProps={
                {
                  id: 'payment_proof',
                  type: 'file',
                  label: (
                    <Translation tkey="ircRegisterDocument.step.payment_proof.label" />
                  ),
                  uploadPlaceholder: 'IMAGE, PDF, DOCX.',
                  DropzoneProps: {
                    multiple: true,
                    accept: {
                      'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
                      'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                      'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                      // 'video/*': [...___ACCEPTED_VIDEO_EXTENSIONS__],
                    },
                    classNames: {
                      root: hasFiles
                        ? 'bg-transparent'
                        : 'bg-[var(--mantine-color-orange-1)]',
                    },
                  },
                  buttonContent: (
                    <Translation tkey="ircRegisterDocument.step.payment_proof.button" />
                  ),
                  description: (
                    <Translation
                      tkey="ircRegisterDocument.step.payment_proof.description"
                      options={{
                        IRC: settings?.settings?.erc_name || 'IRC',
                      }}
                    />
                  ),
                  ...form.getInputProps('renewal.payment_proof'),
                } as TFormElementsOf<'file'>
              }
            />
            <PreviousFile files={paymentProofs} />
          </Box>
          <Box>
            <IrcFormElements
              elementProps={{
                id: 'paid_amount',
                type: 'currency',
                label: 'Paid Amount',
                placeholder: 'e.g., 500,000',
                ...form.getInputProps('paid_amount'),
              }}
            />
            <HelperText helperText="Provide the total amount paid to the IRC" />
          </Box>
        </Stack>
      </FormGeneratorWithIrcEditWrapper>
    </Stack>
  );
}
