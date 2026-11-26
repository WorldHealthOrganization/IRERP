import {
  IProtocolForm,
  ISupportingDocumentConfig,
} from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import ConditionalDocumentFields from './components/ConditionalDocumentFields';

const { useProtocolFormContext } = protocolForm;
export default function RequiredSupplementaryDocumentFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  return (
    <Stack>
      <Text fw={600} fz="body_m">
        <Translation tkey="protocols.steps.supportingDocument.requiredSupplmentary.title" />
      </Text>
      <Stack gap={rem(16)}>
        {form.getValues().supporting_documents.documents?.map((entry, i) => {
          // Entries are built from the document configs (see
          // useSupportingDocumentFields), so they carry the config fields too
          const doc = entry as typeof entry & ISupportingDocumentConfig;
          return (
            <Paper p={rem(16)} key={doc?.id} bg="gray.0" radius="xl">
              <ConditionalDocumentFields form={form} index={i} field={doc} />
            </Paper>
          );
        })}
      </Stack>
    </Stack>
  );
}
