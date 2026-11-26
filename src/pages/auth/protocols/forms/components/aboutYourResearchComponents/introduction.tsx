import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function Introduction() {
  const tPrefix = 'protocols.steps.aboutYourResearch.introduction';

  const { t } = useTranslation({
    keyPrefix: tPrefix,
  });

  const form = useProtocolFormContext();
  const {
    form: { about },
  } = useSelector(selectProtocol);

  return (
    <Stack mb={rem(16)} gap={0}>
      <Text fz="body_m" fw={600} mb={rem(8)}>
        <Translation prefix={tPrefix} tkey="title" />
      </Text>
      <Paper bg="gray.0" p={rem(16)} radius="xl">
        <Stack gap="sm">
          <ReduxFormField
            reference="introduction_background"
            reduxState={about}
            type="rich-text"
            minHeight={rem(150)}
            withToolbar
            withAsterisk
            withBubbleMenu={false}
            id="about.introduction_background"
            label={
              <Translation
                prefix={tPrefix}
                tkey="inputs.backgroundAndRationale.label"
              />
            }
            description={
              <Translation
                prefix={tPrefix}
                tkey="inputs.backgroundAndRationale.description"
              />
            }
            placeholder={t('inputs.backgroundAndRationale.placeholder')}
            key={form.key('about.introduction_background')}
            {...form.getInputProps('about.introduction_background')}
          />

          <ReduxFormField
            reference="introduction_objective"
            reduxState={about}
            type="rich-text"
            minHeight={rem(150)}
            withToolbar
            withAsterisk
            withBubbleMenu={false}
            id="about.introduction_objective"
            label={
              <Translation prefix={tPrefix} tkey="inputs.objectives.label" />
            }
            description={
              <Translation
                prefix={tPrefix}
                tkey="inputs.objectives.description"
              />
            }
            placeholder={t('inputs.objectives.placeholder')}
            key={form.key('about.introduction_objective')}
            {...form.getInputProps('about.introduction_objective')}
          />
        </Stack>
      </Paper>
    </Stack>
  );
}
