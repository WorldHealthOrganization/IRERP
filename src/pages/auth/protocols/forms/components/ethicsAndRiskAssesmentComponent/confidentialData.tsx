import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Group, Text, ThemeIcon } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconAsterisk } from '@tabler/icons-react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export function ConfidentialData() {
  const form = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  return (
    <>
      <Group gap={0}>
        <Text fz="body_m" fw={600} pt="xs">
          <Translation tkey="protocols.steps.ethicsAndRisk.confidentialData.label" />
        </Text>
        <ThemeIcon variant="subtle" c="black">
          <IconAsterisk size={8} stroke={3} color="red" />
        </ThemeIcon>
      </Group>
      <ReduxFormField
        reference="confidentiality_of_data"
        reduxState={ethics}
        id="ethics.confidentiality_of_data"
        type="rich-text"
        withToolbar
        placeholder={t(
          'protocols.steps.ethicsAndRisk.communicationChange.placeholder',
        )}
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.confidentialData.desc" />
        }
        key={form.key('ethics.confidentiality_of_data')}
        {...form.getInputProps('ethics.confidentiality_of_data')}
      />

      <Group gap={0}>
        <Text fz="body_m" fw={600} pt="xs">
          <Translation tkey="protocols.steps.ethicsAndRisk.communicationChange.label" />
        </Text>
        <ThemeIcon variant="subtle" c="black">
          <IconAsterisk size={8} stroke={3} color="red" />
        </ThemeIcon>
      </Group>
      <ReduxFormField
        reference="communication_of_changes"
        reduxState={ethics}
        id="ethics.communication_of_changes"
        type="rich-text"
        withToolbar
        description={
          <Translation tkey="protocols.steps.ethicsAndRisk.communicationChange.desc" />
        }
        placeholder={t(
          'protocols.steps.ethicsAndRisk.communicationChange.placeholder',
        )}
        key={form.key('ethics.communication_of_changes')}
        {...form.getInputProps('ethics.communication_of_changes')}
      />
    </>
  );
}
