import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Button,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus, IconX } from '@tabler/icons-react';
import { formatDate, isValidDate } from '@utils/date.utils';
import type { UploadResponse } from '@utils/uploadFile';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;
export default function ExtraDocumentFields() {
  const { t } = useTranslation();
  const form = useProtocolFormContext();
  const {
    form: { supporting_documents },
  } = useSelector(selectProtocol);
  function handleAddDocument() {
    form.insertListItem('supporting_documents.additional_documents', {
      title: '',
      files: [],
    });
  }
  function handleRemoveDocument(index: number) {
    form.removeListItem('supporting_documents.additional_documents', index);
  }

  return (
    <Paper p={rem(16)} bg="gray.0" radius="xl">
      <Text fw={500} fz="caption_l">
        {t('protocols.steps.supportingDocument.inputs.extraDocuments.title')}
      </Text>
      <Stack>
        {form
          .getValues()
          .supporting_documents.additional_documents?.map(
            (
              document: { title: string; files: (UploadResponse | ID)[] },
              i: number,
            ) => {
              const uploadedFile = document.files?.[0];
              const uploadedAt =
                typeof uploadedFile === 'object'
                  ? uploadedFile?.created_at
                  : undefined;
              return (
                <Stack
                  p={rem(16)}
                  gap={rem(8)}
                  bg="gray.1"
                  className="rounded-xl"
                  key={i}
                  mt={i === 0 ? rem(16) : 0}
                >
                  <Group justify="flex-end" pos="relative" p={0}>
                    <ActionIcon
                      variant="default"
                      p={rem(4)}
                      size={rem(24)}
                      c="gray"
                      onClick={() => handleRemoveDocument(i)}
                    >
                      <IconX />
                    </ActionIcon>
                  </Group>
                  <Grid grow gutter="sm">
                    <Grid.Col span={6}>
                      <ReduxFormField
                        id={`supporting_documents.additional_documents.${i}.title`}
                        type="text"
                        label={t(
                          'protocols.steps.supportingDocument.inputs.extraDocuments.titleLabel',
                        )}
                        placeholder={t(
                          'protocols.steps.supportingDocument.inputs.extraDocuments.titlePlaceholder',
                        )}
                        reference={`supporting_documents.additional_documents.${i}.title`}
                        reduxState={supporting_documents}
                        {...form.getInputProps(
                          `supporting_documents.additional_documents.${i}.title`,
                        )}
                      />
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <ReduxFormField
                        id={`supporting_documents.additional_documents.${i}.files`}
                        type="browse-file"
                        label={t(
                          'protocols.steps.supportingDocument.inputs.extraDocuments.docLabel',
                        )}
                        accept={___ACCEPTED_FILE_EXTENSIONS__.join(',')}
                        reference={`supporting_documents.additional_documents.${i}.files`}
                        reduxState={supporting_documents}
                        {...form.getInputProps(
                          `supporting_documents.additional_documents.${i}.files`,
                        )}
                      />
                    </Grid.Col>
                  </Grid>
                  {isValidDate(uploadedAt) && (
                    <Text fz="caption_m" c="dimmed">
                      {t(
                        'protocols.steps.supportingDocument.inputs.extraDocuments.uploadedOn',
                        { date: formatDate(uploadedAt) },
                      )}
                    </Text>
                  )}
                </Stack>
              );
            },
          )}
      </Stack>

      <Button
        variant="default"
        fz="caption_l"
        fw={500}
        mt="md"
        leftSection={
          <ThemeIcon variant="subtle" size={16} c="gray">
            <IconPlus />
          </ThemeIcon>
        }
        onClick={() => handleAddDocument()}
      >
        Add Other Documents
      </Button>
    </Paper>
  );
}
