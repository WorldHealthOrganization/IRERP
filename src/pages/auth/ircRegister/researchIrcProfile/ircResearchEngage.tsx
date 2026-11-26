import { RootState } from '@/redux/store';
import { ircResearch } from '@/validations/irc.validation';
import { TFieldSet } from '@components/Form';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Center,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';

const IrcResearchEngage = ({ form }: PropsWithForm<ircResearch>) => {
  const irc = useSelector((state: RootState) => state.irc.draftIrcData);
  const { settings } = usePlatformSettings();

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: `Does the ${irc?.juridiction_scope} engage in research?`,
        fields: [
          {
            span: 6,
            id: 'has_engaged_in_research',
            type: 'segmented',
            // onChange: handleResearchEngagement,
            fullWidth: true,

            data: [
              {
                value: 'true',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>Yes</Text>
                    {form.getValues().has_engaged_in_research === 'true' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
              {
                value: 'false',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>No</Text>
                    {form.getValues().has_engaged_in_research === 'false' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
            ],
          },
          <HelperText
            helperText={`This information helps us determine the institutions eligibility for ${settings?.erc_name} registration.`}
          />,
        ],
      },
    ],
    [form.getValues().has_engaged_in_research],
  );

  const theme = useMantineTheme();
  return (
    <Stack mb={rem(26)} gap={rem(0)} data-testid="research-engage">
      <Text fw={500} mb={rem(8)} fz="body_m">
        <Translation tkey="completeIrcRegister.steps.researchProfile.researchEngagement.title" />
      </Text>
      <Paper bg="gray.0" radius={theme.radius.xl} p={rem(16)}>
        <FormGeneratorWithIrcEditWrapper fields={fieldSets} form={form} />
      </Paper>
    </Stack>
  );
};

export default IrcResearchEngage;
