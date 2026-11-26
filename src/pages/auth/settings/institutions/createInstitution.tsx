import iconWorld from '@/assets/globe-icon.svg';
import { IListReponse } from '@/interface/api.interface';
import {
  InstitutionForm,
  InstitutionFormSchema,
} from '@/validations/institution.validation';
import { TInstitutionType } from '@/validations/institutionType.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Image,
  rem,
  Stack,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import AddressFields from '@pages/auth/users/completeProfile/AddressFields';
import { IconCheck, IconX } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { ReactNode, useEffect, useMemo } from 'react';

interface instituteProps {
  title?: string | ReactNode;
  desc?: string | ReactNode;
  subDesc?: string | ReactNode;
  editId?: string;
  editMode?: 'create' | 'edit';
}

const handleCloseModal = () => modals.close('institution');

function InstitutionCreate({
  form,
  title,
  subDesc,
  editMode,
  desc,
  editId,
}: PropsWithForm<InstitutionForm> & instituteProps) {
  const { t } = useTranslation();
  const institutionTypeData = useFetch<'get', IListReponse<TInstitutionType>>(
    '/institutions/types/',
    'get',
  );

  const institutionTypeOptions =
    institutionTypeData.data?.data?.results?.map((institutionType) => ({
      label: institutionType.name,
      value: String(institutionType.id),
    })) || [];

  useEffect(() => {
    if (editId != null && editId !== '') {
      form.setFieldValue('id', editId);
    }
  }, [editId]);

  const fields: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            id: 'name',
            span: 12,
            type: 'text',
            label: t('institutionConfig.inputs.name.label'),
            placeholder: t('institutionConfig.inputs.name.placeholder'),
          },
          {
            id: 'acronyms',
            span: 12,
            type: 'text',
            label: t('institutionConfig.inputs.acronyms.label'),
            placeholder: t('institutionConfig.inputs.acronyms.placeholder'),
          },
          {
            span: 12,
            id: 'institute_nature',
            type: 'segmented',
            label: 'Institute nature',
            fullWidth: true,

            data: [
              {
                value: 'public',
                label: (
                  <Center style={{ gap: 10 }}>
                    Public (Government)
                    {form.getValues().institute_nature === 'public' && (
                      <IconCheck data-testid="icon-check" />
                    )}
                  </Center>
                ),
              },
              {
                value: 'private_profit',
                label: (
                  <Center style={{ gap: 10 }}>
                    Private (For-Profit)
                    {form.getValues().institute_nature === 'private_profit' && (
                      <IconCheck data-testid="icon-check" />
                    )}
                  </Center>
                ),
              },
              {
                value: 'private_non_profit',
                label: (
                  <Center style={{ gap: 10 }}>
                    Private (Not-for-profit)
                    {form.getValues().institute_nature ===
                      'private_non_profit' && (
                      <IconCheck data-testid="icon-check" />
                    )}
                  </Center>
                ),
              },
            ],
          },

          {
            span: 12,
            type: 'select',
            id: 'institute_type',
            data: institutionTypeOptions,
            placeholder: 'e.g., Medical College, Research Center, University',
            helperText:
              'Specify the institution type to help us understand its operational scope.',
            label: 'Type of Institution',
            loading: institutionTypeData?.isLoading,
          },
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
          },
          <AddressFields
            type="permanent"
            form={form}
            noStreetAddress={false}
            withRoomNo={false}
            ids={['country', 'state', 'city', 'street']}
          />,

          <Group w="100%" align="center" justify="center" mt={rem(16)}>
            <Text c="dimmed" fz="caption_l">
              Contact Person
            </Text>
            <Divider
              style={{
                display: 'flex',
                flex: 1,
              }}
            />
          </Group>,
          {
            id: 'contact_person.first_name',
            span: 12,
            type: 'text',
            label: 'First Name',
            placeholder: 'Enter the first name...',
          },
          {
            id: 'contact_person.middle_name',
            span: 12,
            type: 'text',
            label: 'Middle Name',
            placeholder: 'Enter the middle name...',
          },
          {
            id: 'contact_person.last_name',
            span: 12,
            type: 'text',
            label: 'Last Name',
            placeholder: 'Enter the last name...',
          },

          {
            id: 'primary_email',
            span: 12,
            type: 'text',
            label: t('institutionConfig.inputs.email.label'),
            placeholder: t('institutionConfig.inputs.email.placeholder'),
          },

          {
            id: 'primary_phone',
            span: 12,
            type: 'phone',
            label: t('institutionConfig.inputs.phone.label'),
            placeholder: t('institutionConfig.inputs.phone.placeholder'),
          },
        ],
      },
    ],
    [
      institutionTypeData?.isLoading,
      form.getValues().country,
      form.getValues().state,
      form.getValues().street,
      form.getValues().institute_nature,
      t,
    ],
  );

  const theme = useMantineTheme();

  return (
    <Box>
      <Group justify="space-between" align="flex-start">
        <Stack gap={rem(0)}>
          <Text fz="body_l" fw={500}>
            {title}
          </Text>
        </Stack>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={handleCloseModal}
          bg="gray.0"
          radius={theme.radius.md}
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>
      <Text c="dimmed" fz="body_s">
        {desc}
      </Text>
      <Text c="dimmed" fz="body_s">
        {subDesc}
      </Text>
      <Divider my={rem(16)} />

      <FormGenerator fields={fields} form={form} />

      <Divider mt={rem(8)} mb={rem(16)} />
      <Group justify="flex-end">
        <Button type="submit" data-testid="submit-button">
          {editMode === 'create' ? (
            <Translation tkey="institutionConfig.createInstitution.saveBtn" />
          ) : (
            <Translation tkey="institutionConfig.editInstitution.saveBtn" />
          )}
        </Button>
        <Button variant="default" onClick={handleCloseModal}>
          <Translation tkey="institutionConfig.createInstitution.cancelBtn" />
        </Button>
      </Group>
    </Box>
  );
}

export const CreateInsitution = withForm<InstitutionForm>({
  url: '/institutions',
  mode: 'controlled',
  initialValues: {
    name: '',
    country: '',
    city: '',
    state: '',
    website: '',
    institute_type: '',
    institute_nature: '',
    street: '',
    primary_phone: '',
    primary_email: '',
    contact_person: {
      first_name: '',
      last_name: '',
      middle_name: '',
    },
  } as InstitutionForm,
  transformData(data) {
    const institude = {
      ...data,
      institute_type: String(data.institute_type),
      primary_email: data.primary_email ?? '',
      website: data.website ?? '',
    };
    return institude;
  },
  transformEditData(data) {
    const institute = {
      ...data,
      institute_type: data.institute_type ? String(data.institute_type) : '',
      contact_person: {
        ...data.contact_person,
        institution: String(data.contact_person?.institution),
      },
    };
    return institute;
  },
  validationSchema: InstitutionFormSchema,
  submitButton: {
    custom: true,
  },
  customSubmitHandler: async (data) => {
    const splittedData = {
      institution: {
        name: data.name,
        country: data.country,
        city: data.city,
        state: data.state,
        street: data.street,
        primary_phone: data.primary_phone,
        primary_email: data.primary_email,
        website: data.website,
        institute_type: data.institute_type,
        institute_nature: data.institute_nature,
      },
      contact_person: {
        type: 'contact_person',
        first_name: data?.contact_person?.first_name,
        last_name: data?.contact_person?.last_name,
        middle_name: data.contact_person?.middle_name,
        institution: '',
      },
    };

    if (splittedData.institution) {
      let institution;

      if (data.id) {
        institution = await cax().patch(
          `/institutions/${data.id}/`,
          splittedData.institution,
        );
        queryClient.invalidateQueries({ queryKey: ['/institutions/'] });
      } else {
        institution = await cax().post(
          '/institutions/',
          splittedData.institution,
        );
      }

      splittedData.contact_person.institution = institution?.data?.data?.id;
    }

    if (splittedData.contact_person) {
      await cax().post('institution/persons/', splittedData?.contact_person);
    }
    notifications.show({
      color: 'green',
      title: 'Success!',
      message: t('institutionConfig.createInstitution.successText'),
    });
    handleCloseModal();
  },

  postSubmissionOptions: {
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['/institutions/'] });

      notifications.show({
        color: 'green',
        title: t('notificationTexts.success'),
        message: t('institutionConfig.createInstitution.successText'),
      });
      handleCloseModal();
    },
    onError: () => {
      notifications.show({
        color: 'red',
        title: t('notificationTexts.error'),
        message: t('institutionConfig.createInstitution.errorText'),
      });
      handleCloseModal();
    },
  },
  containerProps: { fluid: true, py: 'md' },
})({ Component: InstitutionCreate });
