import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import ExclusionCriteria from './components/exclusion';
import InclusionCriteria from './components/inclusion';

export default function InclusionExclusionCriteria() {
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  return (
    <Stack gap={0} mb={rem(16)}>
      <ReduxFormGroupField
        reference="inclusion_criteria"
        reduxState={methodology}
        label={
          <Text fw={600} fz="body_m" pt="sm">
            <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.title" />
          </Text>
        }
      >
        <InclusionCriteria />
        <ExclusionCriteria />
      </ReduxFormGroupField>
    </Stack>
  );
}
