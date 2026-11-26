import Translation from '@components/Translation';
import { Container, Divider, rem, Text, Title } from '@mantine/core';
import { ConfidentialData } from './confidentialData';
import { ConsentAndRiskInfo } from './consentAndRiskInfo';
import { HumanStudyDetails } from './humanStudyDetails';
import { PaymentCompensation } from './paymentCompensation';
import { StudyProcedureInfo } from './studyProcedure';

export default function EthicsAndRiskAssessmentFields() {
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
        <Translation tkey="protocols.steps.ethicsAndRisk.title" />
      </Title>
      <Text fz="body_s" c="dimmed">
        <Translation tkey="protocols.steps.ethicsAndRisk.desc" />
      </Text>
      <Divider my={rem(16)} />
      <HumanStudyDetails />
      <StudyProcedureInfo />
      <ConsentAndRiskInfo />
      <PaymentCompensation />
      <ConfidentialData />
    </Container>
  );
}
