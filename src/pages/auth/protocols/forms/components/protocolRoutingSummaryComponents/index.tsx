import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };
import Translation from '@components/Translation';
import { Container, Divider, rem, Text, Title } from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import AssignedIrcFields from './AssignedIrcFields';
import ConfirmEthicalComplianceFields from './ConfirmEthicalComplianceFields';
import SharedIRCs from './SharedIRCs';
import SubmissionNoteField from './SubmissionNoteField';

export default function ProtocolRoutingSummaryFields() {
  const { settings } = useAppSettings('general');
  const getCountryNameFromCode = (code: string) => {
    const match = currencyCodes.find(
      (item) => item.country_code.toLowerCase() === code?.toLowerCase(),
    );
    return match?.country || code;
  };
  return (
    <Container
      size="lg"
      bg="white"
      p="xl"
      classNames={{
        root: 'rounded-[var(--mantine-radius-xl)]',
      }}
    >
      <Title order={5} fw={600}>
        <Translation tkey="protocols.steps.protocolRoutingSummary.title" />
      </Title>
      <Text fz="body_s" c="dimmed">
        {/* <Translation tkey="protocols.steps.protocolRoutingSummary.desc" /> */}
        Based on your responses, your protocol will be routed according to the
        national ethical guidelines of{' '}
        {getCountryNameFromCode(settings?.system_country as string)}. Below is
        the Ethics Committee to which your submission will be assigned for
        review and approval.
      </Text>
      <Divider my={rem(16)} />
      <AssignedIrcFields />
      <SharedIRCs />
      <SubmissionNoteField />
      <Divider my="md" />
      <ConfirmEthicalComplianceFields />
    </Container>
  );
}
