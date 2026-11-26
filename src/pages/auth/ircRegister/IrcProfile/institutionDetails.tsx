import { formatInstitutionName } from '@utils/irc.utils';
import iconWorld from '@/assets/globe-icon.svg';
import { IListReponse, IResponseError } from '@/interface/api.interface';
import { RootState } from '@/redux/store';
import { Institution } from '@/validations/institution.validation';
import { TInstitutionType } from '@/validations/institutionType.validation';
import {
  InstitutionalProfile,
  institutionalProfileSchema,
} from '@/validations/irc.validation';
import { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  Box,
  Flex,
  Group,
  Image,
  Paper,
  rem,
  Text,
  ThemeIcon,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import './ircprofile.module.css';

interface InstitutionListReponse<T> {
  code: number;
  data: T[];
  message: string;
  error: IResponseError;
}

const InstitutionDetails = ({ form }: PropsWithForm<InstitutionalProfile>) => {
  const theme = useMantineTheme();
  // Read once at the top: hooks must not be called inside callbacks
  const params = useParams();
  const { type } = params;
  const followUpMode = type === 'edit' || type === 'renew';
  const isPostApproval = type === 'update' || type === 'renew';
  const myIrc = useSelector((state: RootState) => state.irc.myIrc);
  const [selectedInstitute, setSelectedInstitute] =
    useState<Institution | null>(
      (myIrc?.institution as unknown as Institution) || null,
    );

  const institutionData = useFetch<'get', InstitutionListReponse<Institution>>(
    '/profiles/institutions',
    'get',
  );

  const institutionOptions =
    institutionData.data?.data?.map((institution) => ({
      label: formatInstitutionName(
        institution.institution_name,
        (institution as { institution_city?: string }).institution_city,
      ),
      value: String(institution.institution),
    })) || [];

  const institutionTypeData = useFetch<'get', IListReponse<TInstitutionType>>(
    '/institutions/types/',
    'get',
  );

  const institutionTypeOptions = useMemo(
    () =>
      institutionTypeData.data?.data?.results?.map((institutionType) => ({
        label: institutionType.name,
        value: String(institutionType.id),
      })) || [],
    [institutionTypeData?.data],
  );

  useEffect(() => {
    const institution = institutionData.data?.data?.find(
      (item) =>
        Number(item.institution) === Number(form.getValues().institution),
    );

    if (institution) {
      setSelectedInstitute(institution);
    }
  }, [institutionData.data?.data, form.getValues().institution]);

  const handleInstitutionChange = (value: string) => {
    const institution = institutionData.data?.data?.find(
      (institution) => Number(institution.institution) === Number(value),
    );
    if (institution) {
      setSelectedInstitute(institution);
    } else {
      setSelectedInstitute(null);
    }
    if (value && value !== null && value !== undefined) {
      form.setFieldValue('institution', value);

      form.setFieldValue(
        'institute_nature',
        institution?.institute_nature || 'public',
      );
      form.setFieldValue(
        'institute_type',
        String(institution?.institute_type || ''),
      );
      form.setFieldValue('website', institution?.website || '');
    } else {
      form.setFieldValue('institution', '');
      form.setFieldValue('institute_nature', 'public');
      form.setFieldValue('institute_type', '');
      form.setFieldValue('website', '');
    }
  };

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          ...(spreadOnCondition(!isPostApproval, [
            {
              id: 'institution',
              span: 12,
              type: 'select',
              data: institutionOptions,
              placeholder: 'Select your institution',
              helperText:
                'Only the institutions added to your user profile will be displayed here',
              label: 'Select your institution',
              allowDeselect: false,
              onChange: (value: string) => {
                handleInstitutionChange(value);
              },
              loading: institutionData.isLoading,
              required: true,
            },
          ]) as []),
          ...(spreadOnCondition(!isPostApproval, [
            {
              span: 12,
              id: 'institute_nature',
              type: 'segmented',
              label: 'Legal Nature of Institution',
              ...(type !== 'edit' && {
                disabled: !!selectedInstitute?.has_irc,
              }),
              description: (
                <Text mb={rem(4)} fz="caption_m">
                  Select the category that best describes the legal status of
                  your institution
                </Text>
              ),
              fullWidth: true,
              required: true,
              data: __INSTITUTE_NATURE__.map((nature) => ({
                value: nature.value,
                label: (
                  <Group>
                    <Tooltip label={nature.label}>
                      <Text
                        {...spreadOnCondition(
                          form.getValues().institute_nature === nature.value,
                          {
                            truncate: true,
                            flex: 0.9,
                          },
                        )}
                      >
                        {nature.label}
                      </Text>
                    </Tooltip>
                    {!followUpMode &&
                      form.getValues().institute_nature === nature.value && (
                        <IconCheck />
                      )}
                  </Group>
                ),
              })),
            },
            {
              span: 12,
              type: 'select',
              id: 'institute_type',
              required: true,
              ...(type !== 'edit' && {
                disabled: !!selectedInstitute?.has_irc,
              }),
              data: institutionTypeOptions,
              allowDeselect: false,
              placeholder: 'e.g., Medical College, Research Center, University',
              helperText:
                'Specify the institution type to help us understand its operational scope.',
              label: 'Type of Institution',
            },
          ]) as []),
          {
            span: 12,
            id: 'website',
            type: 'text',
            placeholder: 'e.g., www.example.edu',
            label: (
              <Translation
                tkey="completeIrcRegister.steps.institutionalDetails.website"
                // @ts-expect-error ignore
                components={{
                  Text: <Text component="span" size="caption_l" c="dimmed" />,
                }}
              />
            ),
            helperText:
              'If your institution has an official website, include it here',

            leftSection: (
              <Flex align="center" gap={6} px={12} py={10} w="50px">
                <ThemeIcon size="sm" radius="xl" variant="subtle">
                  <Image
                    src={iconWorld}
                    alt="icon"
                    fit="contain"
                    width="70%"
                    height="70%"
                  />
                </ThemeIcon>
                <Text size="sm" c="black">
                  URL
                </Text>
              </Flex>
            ),
            classNames: {
              section: 'w-8',
              input: 'pl-20',
            },
            validationSchema: institutionalProfileSchema({
              params,
            }).shape.website,
          },
        ],
      },
    ],
    [
      form.getValues().institution,
      form.getValues().institute_nature,
      form.getValues().institute_type,
      institutionData.isLoading,
      institutionOptions,
      institutionTypeOptions,
      selectedInstitute?.has_irc,
      type,
    ],
  );

  return (
    <Box>
      {!isPostApproval && (
        <Text fz="body_m" fw={600} mb={rem(8)}>
          <Translation tkey="completeIrcRegister.steps.institutionalDetails.title" />
        </Text>
      )}
      <Paper
        bg={!isPostApproval ? 'gray.0' : 'white'}
        p={!isPostApproval ? rem(16) : rem(0)}
        radius={theme.radius.xl}
      >
        <FormGeneratorWithIrcEditWrapper fields={fieldSets} form={form} />
      </Paper>
    </Box>
  );
};

export default InstitutionDetails;
