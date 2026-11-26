import type { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Button,
  Divider,
  Fieldset,
  Flex,
  Grid,
  GridCol,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus, IconX } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function SecondaryIdentifyingNumbers() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.aboutYourResearch.secondaryIdentify',
  });

  const {
    form: { about },
  } = useSelector(selectProtocol);

  const addSecondaryFields = () => {
    form.insertListItem('about.secondary_ids', {
      issuing_authority: '',
      identifier_number: '',
    });
  };

  const removeSecondaryFields = (index: number) => {
    form.removeListItem('about.secondary_ids', index);
  };
  const visible = !form.getValues().about?.secondary_id_number_not_applicable;
  useEffect(() => {
    if (!visible) {
      form.setFieldValue('about.secondary_ids', []);
    }
  }, [visible]);
  return (
    <>
      <Grid align="center">
        <GridCol span={9}>
          <Text fz="body_m" fw={600}>
            <Translation
              tkey="title"
              prefix="protocols.steps.aboutYourResearch.secondaryIdentify"
              // @ts-expect-error ignore
              components={{
                Text: <Text c="dimmed" component="span" size="caption_l" />,
              }}
            />
          </Text>
        </GridCol>
        <GridCol span={3}>
          <ReduxFormField
            reference="secondary_id_number_not_applicable"
            reduxState={about}
            id="about.secondary_id_number_not_applicable"
            label="Not applicable"
            type="switch"
            {...form.getInputProps('about.secondary_id_number_not_applicable', {
              type: 'checkbox',
            })}
          />
        </GridCol>
      </Grid>
      <ReduxFormGroupField
        reference="secondary_ids"
        reduxState={about}
        label={
          <Stack gap={0} mb={rem(16)}>
            {visible && (
              <Text fz="caption_l" c="dimmed">
                {t('desc')}
              </Text>
            )}
          </Stack>
        }
      >
        <Paper bg={visible ? 'gray.0' : 'none'} p={rem(16)} radius="md">
          <Fieldset>
            {(form.getValues().about?.secondary_ids || []).map((_, index) => {
              const fields: TFieldSet[] = [
                {
                  fields: [
                    {
                      span: 12,
                      id: `about.secondary_ids.${index}.issuing_authority`,
                      reference: `secondary_ids.${index}.issuing_authority`,
                      type: 'text',
                      label: t('inputs.issuingAuthority.label'),
                      description: t('inputs.issuingAuthority.desc'),
                      placeholder: t('inputs.issuingAuthority.placeholder'),
                    },
                    {
                      span: 12,
                      id: `about.secondary_ids.${index}.identifier_number`,
                      reference: `secondary_ids.${index}.identifier_number`,
                      type: 'text',
                      withAsterisk: true,

                      label: t('inputs.identifyNumber.label'),
                      description: t('inputs.identifyNumber.desc'),
                      placeholder: t('inputs.identifyNumber.placeholder'),
                    },
                  ],
                },
              ];

              return (
                <Paper key={index} pos="relative" bg="none">
                  {index > 0 && <Divider my="lg" />}
                  {
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      bg="gray.1"
                      pos="absolute"
                      // top={rem(6)}
                      right={rem(0)}
                      onClick={() => removeSecondaryFields(index)}
                    >
                      <IconX size={16} />
                    </ActionIcon>
                  }
                  <FormGenerator
                    form={form}
                    fields={fields}
                    reduxState={about}
                  />
                </Paper>
              );
            })}
            {visible && (
              <Flex justify="start">
                <Button
                  variant="default"
                  fz="caption_l"
                  fw="600"
                  leftSection={<IconPlus size={18} />}
                  onClick={addSecondaryFields}
                >
                  {t('btnText')}
                </Button>
              </Flex>
            )}
          </Fieldset>
        </Paper>
      </ReduxFormGroupField>
    </>
  );
}
