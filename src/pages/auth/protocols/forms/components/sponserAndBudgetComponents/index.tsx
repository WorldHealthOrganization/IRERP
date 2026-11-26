import { type IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import {
  Container,
  Divider,
  Flex,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
import TotalBudgetBreakDownField from './commponents/TotalBudgetBreakDownField';
import { useCalculatedBudget } from './hooks/useCalculatedBudget';
import { SelfSponsorshipSection } from './selfSponsor';

const { useProtocolFormContext } = protocolForm;

export default function SponserAndBudgetFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const theme = useMantineTheme();
  const {
    form: { sponsorship_budget },
  } = useSelector(selectProtocol);

  const displayBudget = useCalculatedBudget(form);

  return (
    <Container
      size="lg"
      bg="white"
      p={rem(32)}
      style={{
        borderRadius: theme.radius.xl,
      }}
    >
      <Title order={5} fw={600}>
        <Translation tkey="protocols.steps.sponsorAndBudget.title" />
      </Title>
      <Text fz="body_s" c="dimmed">
        <Translation tkey="protocols.steps.sponsorAndBudget.desc" />
      </Text>
      <Divider my={rem(16)} />
      <Stack mb={rem(16)}>
        <SelfSponsorshipSection form={form} reduxState={sponsorship_budget} />
        <TotalBudgetBreakDownField />
        <Divider my={rem(16)} />
        <Flex justify={'space-between'}>
          <Text fw={600}>
            <Translation tkey="protocols.steps.sponsorAndBudget.totalBudget" />
          </Text>
          <Text fw={600}>{displayBudget}</Text>
        </Flex>
      </Stack>
    </Container>
  );
}
