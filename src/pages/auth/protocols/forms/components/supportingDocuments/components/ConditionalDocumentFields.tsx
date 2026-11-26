import {
  IProtocolForm,
  ISupportingDocumentConfig,
} from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useTranslation from '@hooks/useTranslation';
import { Group, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

interface ConditionalDocumentFieldsProps {
  index: number;
  field: ISupportingDocumentConfig;
  form: UseFormReturnType<IProtocolForm>;
}

const { useProtocolFormContext } = protocolFormContext;
function DocumentFieldLabel({
  field,
  index,
}: {
  field: ISupportingDocumentConfig;
  index: number;
}) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { supporting_documents },
  } = useSelector(selectProtocol);
  const isApplicable =
    !form.getValues().supporting_documents?.documents?.[index]?.not_applicable;

  return (
    <Stack gap={0}>
      <Group justify="space-between">
        <Text fz="caption_l" fw={500}>
          {field?.label}
          {field?.required && <span className="ml-1 required-asterisk">*</span>}
        </Text>

        <ReduxFormField
          id={`supporting_documents.documents.${index}.not_applicable`}
          type="switch"
          label="Not Applicable"
          reference={`supporting_documents.documents.${index}.not_applicable`}
          reduxState={supporting_documents}
          {...form.getInputProps(
            `supporting_documents.documents.${index}.not_applicable`,
            {
              type: 'checkbox',
            },
          )}
        />
      </Group>
      {!isApplicable && (
        <Text fz="caption_l" fw={500}>
          Explain why this section is not included in your protocol?
        </Text>
      )}
    </Stack>
  );
}

export default function ConditionalDocumentFields({
  form,
  index,
  field,
}: ConditionalDocumentFieldsProps) {
  const { t } = useTranslation();

  const {
    form: { supporting_documents },
  } = useSelector(selectProtocol);
  const isApplicable =
    !form.getValues().supporting_documents?.documents?.[index]?.not_applicable;

  form.watch(
    `supporting_documents.documents.${index}.not_applicable`,
    (val) => {
      if (form.getValues().supporting_documents?.documents?.[index]) {
        if (val.value) {
          form.setFieldValue(
            `supporting_documents.documents.${index}.files`,
            [],
          );
        } else {
          form.setFieldValue(
            `supporting_documents.documents.${index}.description`,
            '',
          );
        }
      }
    },
  );

  return (
    <>
      {isApplicable && (
        <ReduxFormField
          id={`supporting_documents.documents.${index}.files`}
          type="browse-file"
          reference={`supporting_documents.documents.${index}.files`}
          reduxState={supporting_documents}
          accept={___ACCEPTED_FILE_EXTENSIONS__.join(',')}
          maxFiles={field?.allow_multiple ? 5 : 1}
          maxSize={5 * 1024 * 1024}
          classNames={{
            label: '!w-full',
          }}
          label={<DocumentFieldLabel field={field} index={index} />}
          containerClassName="!p-0 !m-0"
          multiple={field?.allow_multiple}
          {...form.getInputProps(
            `supporting_documents.documents.${index}.files`,
          )}
        />
      )}

      {!isApplicable && (
        <ReduxFormField
          id={`supporting_documents.documents.${index}.description`}
          type="textarea"
          maxRows={6}
          reference={`supporting_documents.documents.${index}.description`}
          placeholder={t(
            'protocols.steps.supportingDocument.inputs.descriptionPlaceholder',
          )}
          label={<DocumentFieldLabel field={field} index={index} />}
          classNames={{
            label: '!w-full',
          }}
          containerClassName="!p-0 !m-0"
          reduxState={supporting_documents}
          {...form.getInputProps(
            `supporting_documents.documents.${index}.description`,
          )}
        />
      )}
    </>
  );
}
