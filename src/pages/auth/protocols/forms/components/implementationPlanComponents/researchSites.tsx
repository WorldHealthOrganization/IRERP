import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { Divider, Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
import MultisiteFields from './multisiteFields';
import NationwideField from './nationwideField';

const { useProtocolFormContext } = protocolForm;

export default function ResearchSites() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);

  return (
    <ReduxFormGroupField
      reference="site_institutions"
      reduxState={implementation_plan}
      label={
        <Text fz="body_m" fw={600} mb="md">
          <Translation tkey="protocols.steps.implementationPlan.researchSites.title" />
        </Text>
      }
    >
      <Stack gap={0} mb="md">
        <Paper bg="gray.0" radius="xl">
          <NationwideField />
          <Divider my={rem(16)} />
          {(form.getValues().implementation_plan
            .research_implementation_type === 'through_research_institutions' ||
            form.getValues().implementation_plan
              .research_implementation_place === 'hospital') && (
            <MultisiteFields />
          )}
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
