import RequiredSupplementaryDocumentFields from '@/pages/auth/protocols/forms/components/supportingDocuments/RequiredSupplementaryDocumentFields.tsx';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { Container, Divider, rem, Stack, Text, Title } from '@mantine/core';
import { useSelector } from 'react-redux';
import ExtraDocumentFields from './ExtraDocumentFields';

export default function SupportingDocumentsFields() {
  const {
    form: { supporting_documents },
  } = useSelector(selectProtocol);
  return (
    <Container size="lg" bg="white" p={rem(32)} className="rounded-xl">
      <Stack gap={rem(16)}>
        <Stack gap={0}>
          <Title order={5} fw={600}>
            <Translation tkey="protocols.steps.supportingDocument.title" />
          </Title>
          <Text fz="body_s" c="dimmed">
            <Translation tkey="protocols.steps.supportingDocument.desc" />
          </Text>
        </Stack>
        <Divider my={rem(16)} />
        <ReduxFormGroupField
          reference="supporting_documents"
          reduxState={supporting_documents}
        >
          <RequiredSupplementaryDocumentFields />
        </ReduxFormGroupField>
        <ExtraDocumentFields />
      </Stack>
    </Container>
  );
}
