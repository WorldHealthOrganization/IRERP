import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useTranslation from '@hooks/useTranslation';
import { rem, Stack } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function AboutYourResearchTitleFields() {
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.aboutYourResearch.inputs',
  });

  const form = useProtocolFormContext();
  const {
    form: { about },
  } = useSelector(selectProtocol);
  return (
    <Stack mb={rem(16)}>
      <Stack gap={0}>
        <ReduxFormField
          reference="scientific_title"
          reduxState={about}
          type="text"
          id="about.scientific_title"
          label={t('scientificTitle.label')}
          placeholder={t('scientificTitle.placeholder')}
          helperText={t('scientificTitle.helperText')}
          description={t('scientificTitle.description')}
          withAsterisk
          key={form.key('about.scientific_title')}
          {...form.getInputProps('about.scientific_title')}
        />
      </Stack>
      <Stack gap={0}>
        <ReduxFormField
          reference="public_title"
          reduxState={about}
          id="about.public_title"
          type="text"
          withAsterisk
          label={t('publicTitle.label')}
          placeholder={t('publicTitle.placeholder')}
          helperText={t('publicTitle.helperText')}
          description={t('publicTitle.description')}
          key={form.key('about.public_title')}
          {...form.getInputProps('about.public_title')}
        />
      </Stack>
    </Stack>
  );
}
