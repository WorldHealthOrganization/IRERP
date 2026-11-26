import { IResponse } from '@/interface/api.interface';
import type { IRC } from '@/interface/irc.interface';
import {
  ircNameSchema,
  type IrcDetailsType,
} from '@/validations/irc.validation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import IrcFormElements from '../components/IrcFormElements';

interface IrcDetailsProps extends PropsWithForm<IrcDetailsType> {
  pendingAndActiveIrcs: IRC[];
  irc?: IRC;
}

export const checkIrcNameUniqueness = (name: string, ircNames: Set<string>) => {
  return !ircNames.has(name.toLowerCase());
};

const IrcDetails = ({ form, irc }: IrcDetailsProps) => {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const { type } = useParams<{ type: string }>();

  const ircNames = useFetch<'get', IResponse<string[]>>(`/irc/names/`, 'get');
  const lowerCaseIrcNames = ircNames?.data?.data?.map((name: string) =>
    name?.trim().toLowerCase(),
  );

  const checkUniqueness = useCallback(
    (value: string) => {
      const handler = setTimeout(() => {
        if (lowerCaseIrcNames?.includes(value?.trim().toLowerCase())) {
          form.setFieldError(
            'name',
            'The IRC name already exists. Please choose a different name.',
          );
          form.setFieldValue('is_name_unique', false);
        } else {
          form.setFieldValue('is_name_unique', true);
          form.clearFieldError('name');
        }
      }, 1000);

      return () => {
        clearTimeout(handler);
      };
    },
    [lowerCaseIrcNames],
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (type === 'onboard' || type === 'register') checkUniqueness(value);
    form.setFieldValue('name', value);
  };

  const showYearField =
    type === 'onboard' || (type === 'edit' && !irc?.is_new_irc);
  const { settings } = usePlatformSettings();

  return (
    <Stack gap={rem(0)} mb={rem(26)}>
      <Text fz="body_m" fw={500} mb={rem(8)}>
        {settings?.erc_name ? settings?.erc_name : 'IRC'} Details
      </Text>
      <Paper bg="gray.0" radius={theme.radius.xl} p={rem(16)} component={Stack}>
        <IrcFormElements
          elementProps={{
            id: 'name',
            type: 'text',
            required: true,
            label: settings?.erc_name
              ? t('completeIrcRegister.steps.ircDetails.label', {
                  IRC: settings?.erc_name,
                })
              : t('completeIrcRegister.steps.ircDetails.label', {
                  IRC: 'IRC',
                }),
            placeholder: `e.g., My ${settings?.erc_name}`,
            error: form.errors.name,
            value: form.getValues().name,
            onChange: handleChange,
          }}
          validationSchema={ircNameSchema}
        />

        {showYearField && (
          <IrcFormElements
            elementProps={{
              id: 'estd_year',
              label: 'Year of first establishment (A.D)',
              type: 'year-picker',
              placeholder: 'e.g., 2025',
              maxDate: new Date(),
              required: true,
              valueFormat: 'YYYY',
              ...form.getInputProps('estd_year'),
            }}
          />
        )}
      </Paper>
    </Stack>
  );
};

export default IrcDetails;
