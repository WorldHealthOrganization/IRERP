import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { fetchBrandingSuccess } from '@/redux/slices/branding.slice';
import { TAppSetting } from '@/validations/appSetting.validation';
import {
  platformConfigurationSchema,
  TPlatformConfiguration,
} from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import useAppSettings, { appSettingsQueryOption } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Center,
  Divider,
  FileButton,
  Group,
  Loader,
  rem,
  ScrollAreaAutosize,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconCheck,
  IconDeviceFloppy,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';
import toastError from '@utils/toastError';
import upload, { UploadResponse } from '@utils/uploadFile';
import { useEffect } from 'react';

const Branding = ({
  form,
  mutation,
}: PropsWithForm<TPlatformConfiguration>) => {
  const { t } = useTranslation();
  const { brandingData } = useAppBrandingData();
  const settings = useAppSettings(false, { filter: `group_name=branding` });
  const nationalErcData = useFetch<'get', IListReponse<IRC>>(
    '/irc',
    'get',
    {},
    'status=active&committee=1',
  );

  const nationalErcOptions = nationalErcData.data?.data?.results?.map(
    (national) => ({
      label: national.name ?? '',
      value: String(national.id),
    }),
  );
  const handleDiscard = () => {
    form.reset();
  };
  useEffect(() => {
    if (settings.data?.data.results) {
      const result = settings.data?.data.results.reduce(
        (
          acc: { [x: string]: string | boolean | string[] },
          curr: {
            id?: string | number;
            field_value?: string | boolean | string[];
            field_key?: string;
            group_name?: string;
            field_label?: string;
            field_remarks?: string;
          },
        ) => {
          const key = (curr.field_key ?? '').toLowerCase();

          let value: string[] | boolean | string = '';

          if (Array.isArray(curr.field_value)) {
            value = curr.field_value;
          } else if (typeof curr.field_value === 'string') {
            try {
              value = JSON.parse(curr.field_value.replace(/'/g, '"'));
            } catch {
              value = curr.field_value;
            }
          } else if (typeof curr.field_value === 'boolean') {
            value = curr.field_value;
          }

          const booleanKeys = new Set([
            'does_the_country_have_a_national_organization_committee',
          ]);

          if (booleanKeys.has(key)) {
            value = String(value);
          }

          if (key === 'name_of_national_organization_governing_erc') {
            value = String(curr.field_value ?? '');
          }

          acc[key] = value || '';

          return acc;
        },
        {} as Record<string, string | boolean | string[]>,
      ) as Record<string, unknown>;

      form.setValues(result);
      form.resetDirty(result as TPlatformConfiguration);
    }
  }, [settings.data?.data.results]);

  const isFormLoading = settings?.isLoading || mutation?.isPending;

  return (
    <>
      {settings.isLoading ? (
        <Center>
          <Loader data-testid="loader" color="blue" />
        </Center>
      ) : (
        <>
          <ScrollAreaAutosize
            mx="auto"
            w="full"
            mah="calc(100vh - 232px)"
            scrollbars="y"
            offsetScrollbars="present"
          >
            <Group w={rem(720)}>
              <Stack gap={rem(16)}>
                {/* head section */}
                <Stack gap={rem(4)}>
                  <Text fz={'body_m'} fw={500}>
                    <Translation tkey="brandingForm.title" />
                  </Text>
                  <Text fz={'caption_l'} c={'gray.7'} w="60%">
                    <Translation tkey="brandingForm.description" />
                  </Text>
                </Stack>
                <Divider />
              </Stack>

              {/* logo section */}
              <Group mr={rem(20)}>
                <Stack gap={rem(16)}>
                  <Stack gap={8} w="60%">
                    <Text fz={'caption_l'} fw={500}>
                      <Translation tkey="brandingForm.uploadInput.title" />
                    </Text>
                    <HelperText
                      helperText={
                        <Translation tkey="brandingForm.uploadInput.info" />
                      }
                    />
                  </Stack>

                  <Group>
                    <Stack gap="md">
                      <Skeleton visible={isFormLoading}>
                        <Group>
                          <Stack align="center" pos="relative">
                            <Box pos="relative" w="fit-content">
                              <Avatar
                                size="xl"
                                src={form.getValues().logo_first}
                              />

                              {form.getValues().logo_first && (
                                <ActionIcon
                                  variant="light"
                                  radius="md"
                                  size="sm"
                                  pos="absolute"
                                  top={0}
                                  right={0}
                                  onClick={() =>
                                    form.setFieldValue('logo_first', '')
                                  }
                                  style={{
                                    transform: 'translate(30%, -30%)',
                                  }}
                                >
                                  <IconX size={14} />
                                </ActionIcon>
                              )}
                            </Box>

                            <FileButton
                              onChange={(file: File | null) => {
                                if (!file) return;

                                upload([file], {
                                  isProtected: false,
                                  onChange(f, err) {
                                    if (err) {
                                      notifications.show({
                                        title: 'Error',
                                        message: (
                                          <Translation tkey="brandingForm.imageError" />
                                        ),
                                      });
                                    } else {
                                      notifications.show({
                                        title: 'Success',
                                        message: (
                                          <Translation tkey="brandingForm.imageSuccess" />
                                        ),
                                      });

                                      form.setFieldValue(
                                        'logo_first',
                                        Array.isArray(f)
                                          ? (f[0] as UploadResponse)?.file
                                          : f?.file || '',
                                      );
                                    }
                                  },
                                });
                              }}
                              accept={___ACCEPTED_IMAGE_EXTENSIONS__.join(',')}
                            >
                              {(props) => (
                                <Button
                                  bg="gray.1"
                                  size="sm"
                                  variant="light"
                                  {...props}
                                >
                                  <Translation tkey="brandingForm.logoUpload" />
                                </Button>
                              )}
                            </FileButton>
                            {form.errors.logo_first && (
                              <Group wrap="nowrap" gap="xs">
                                <ThemeIcon
                                  size={16}
                                  variant="transparent"
                                  color="red.6"
                                >
                                  <IconInfoCircle />
                                </ThemeIcon>
                                <Text size="caption_m" c={'red.6'}>
                                  {form.errors.logo_first}
                                </Text>
                              </Group>
                            )}
                          </Stack>

                          <Stack align="center" pos="relative">
                            <Box pos="relative" w="fit-content">
                              <Avatar
                                size="xl"
                                src={form.getValues().logo_second}
                              />

                              {form.getValues().logo_second && (
                                <ActionIcon
                                  variant="light"
                                  radius="md"
                                  size="sm"
                                  pos="absolute"
                                  top={0}
                                  right={0}
                                  onClick={() =>
                                    form.setFieldValue('logo_second', '')
                                  }
                                  style={{
                                    transform: 'translate(30%, -30%)',
                                  }}
                                >
                                  <IconX size={14} />
                                </ActionIcon>
                              )}
                            </Box>

                            <FileButton
                              onChange={(file: File | null) => {
                                if (!file) return;

                                upload([file], {
                                  isProtected: false,
                                  onChange(f, err) {
                                    if (err) {
                                      notifications.show({
                                        title: 'Error',
                                        message: (
                                          <Translation tkey="brandingForm.imageError" />
                                        ),
                                      });
                                    } else {
                                      notifications.show({
                                        title: 'Success',
                                        message: (
                                          <Translation tkey="brandingForm.imageSuccess" />
                                        ),
                                      });

                                      form.setFieldValue(
                                        'logo_second',
                                        Array.isArray(f)
                                          ? (f[0] as UploadResponse)?.file
                                          : f?.file || '',
                                      );
                                    }
                                  },
                                });
                              }}
                              accept={___ACCEPTED_IMAGE_EXTENSIONS__.join(',')}
                            >
                              {(props) => (
                                <Button
                                  bg="gray.1"
                                  size="sm"
                                  variant="light"
                                  {...props}
                                >
                                  <Translation tkey="brandingForm.logoUpload" />
                                </Button>
                              )}
                            </FileButton>
                          </Stack>
                        </Group>
                      </Skeleton>
                    </Stack>
                  </Group>
                </Stack>
              </Group>

              {/* form section */}
              <Stack w="70%" gap={rem(18)}>
                <Stack gap={0}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="portal_name"
                      type="text"
                      label={
                        <Translation tkey="brandingForm.portalName.label" />
                      }
                      placeholder="Nepal Ethics Platform"
                      {...form.getInputProps('portal_name')}
                    />
                  </Skeleton>
                  <HelperText
                    helperText={
                      <Translation tkey="brandingForm.portalName.info" />
                    }
                    spacing={1}
                  />
                </Stack>

                <Stack gap={0}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="platform_title"
                      type="text"
                      label={
                        <Translation tkey="brandingForm.platformName.label" />
                      }
                      placeholder="Integrated Research Ethics Review Platform"
                      {...form.getInputProps('platform_title')}
                    />
                  </Skeleton>
                  <HelperText
                    helperText={
                      <Translation tkey="brandingForm.platformName.info" />
                    }
                    spacing={1}
                  />
                </Stack>

                <Stack gap={0}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="platform_description"
                      type="rich-text"
                      data-testid="platform-description-input"
                      maxHeight={rem(200)}
                      label={
                        <Translation tkey="brandingForm.platformDescription.label" />
                      }
                      placeholder="Provide a description about platform"
                      {...form.getInputProps('platform_description')}
                    />
                  </Skeleton>
                  <HelperText
                    helperText={
                      <Translation tkey="brandingForm.platformDescription.info" />
                    }
                    spacing={1}
                  />
                </Stack>

                <Stack gap={0}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="nhrc_name"
                      type="text"
                      placeholder="NHRC"
                      label={
                        <Translation tkey="brandingForm.NationalHealthName.label" />
                      }
                      {...form.getInputProps('nhrc_name')}
                    />
                  </Skeleton>
                  <HelperText
                    helperText={<Translation tkey="brandingForm.erc.info" />}
                    spacing={1}
                  />
                </Stack>

                <Stack gap={16}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="erc_name"
                      type="text"
                      label={
                        <Translation tkey="brandingForm.ethicsName.label" />
                      }
                      placeholder={
                        brandingData?.erc_name
                          ? t('brandingForm.placeholder', {
                              IRC: brandingData?.erc_name,
                            })
                          : t('brandingForm.placeholder', { IRC: 'IRC' })
                      }
                      {...form.getInputProps('erc_name')}
                    />
                  </Skeleton>
                  <Skeleton visible={isFormLoading}>
                    <FormElements<'segmented'>
                      id="does_the_country_have_a_national_organization_committee"
                      label="Does the country have a  national organization governing Ethics Review Committees?"
                      transitionDuration={400}
                      transitionTimingFunction="linear"
                      defaultValue={
                        form.getValues()
                          .does_the_country_have_a_national_organization_committee
                          ? 'true'
                          : 'false'
                      }
                      type="segmented"
                      data={[
                        {
                          value: 'true',
                          label: (
                            <Center w={rem(150)} style={{ gap: 8 }}>
                              <Text>Yes</Text>
                              {form.getValues()
                                .does_the_country_have_a_national_organization_committee ===
                                'true' && <IconCheck size={'16px'} />}
                            </Center>
                          ),
                        },
                        {
                          value: 'false',
                          label: (
                            <Center w={rem(150)} style={{ gap: 8 }}>
                              <Text>No</Text>
                              {form.getValues()
                                .does_the_country_have_a_national_organization_committee ===
                                'false' && <IconCheck size={'16px'} />}
                            </Center>
                          ),
                        },
                      ]}
                      {...form.getInputProps(
                        'does_the_country_have_a_national_organization_committee',
                      )}
                      onChange={(value) => {
                        if (
                          value === 'true' &&
                          !form.getValues()
                            .name_of_national_organization_governing_erc
                        ) {
                          form.setFieldValue(
                            'name_of_national_organization_governing_erc',
                            'IRB',
                          );
                        } else {
                          form.setFieldValue(
                            'name_of_national_organization_governing_erc',
                            '',
                          );
                        }
                        form.setFieldValue(
                          'does_the_country_have_a_national_organization_committee',
                          value,
                        );
                      }}
                    />
                  </Skeleton>
                  {form.getValues()
                    .does_the_country_have_a_national_organization_committee ===
                    'true' && (
                    <Stack gap={0}>
                      <Skeleton visible={isFormLoading}>
                        <FormElements
                          id="name_of_national_organization_governing_erc"
                          type="select"
                          placeholder="IRB"
                          data={nationalErcOptions}
                          label={<Translation tkey="brandingForm.erc.label" />}
                          {...form.getInputProps(
                            'name_of_national_organization_governing_erc',
                          )}
                        />
                      </Skeleton>
                      <HelperText
                        helperText={
                          <Translation tkey="brandingForm.NationalHealthName.info" />
                        }
                        spacing={1}
                      />
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </Group>
          </ScrollAreaAutosize>
          <Divider />
          {/* btn section */}
          <Group gap={rem(8)}>
            <Button
              variant="light"
              c={'black'}
              onClick={handleDiscard}
              fz="body_s"
            >
              <Translation tkey="brandingForm.discardBtn" />
            </Button>

            <Button
              leftSection={<IconDeviceFloppy />}
              type="submit"
              disabled={!form.isDirty()}
              loading={mutation?.isPending}
              data-testid="submit-button"
              fz="body_s"
            >
              <Translation tkey="brandingForm.saveBtn" />
            </Button>
          </Group>
        </>
      )}
    </>
  );
};

const BrandingForm = withForm<TPlatformConfiguration>({
  url: '/app-settings',
  mode: 'controlled',
  initialValues: {
    erc_name: 'IRC',
    name_of_national_organization_governing_erc: 'NHRC',
    nhrc_name: 'IRB',
  },
  validationSchema: platformConfigurationSchema,
  submitButton: { custom: true },
  transformData(data) {
    const branding = {
      ...data,
      logo_first: Array.isArray(data.logo_first)
        ? (data.logo_first as UploadResponse[]).map((item) => item.file)
        : data.logo_first,
      logo_second: Array.isArray(data.logo_second)
        ? (data.logo_second as UploadResponse[]).map((item) => item.file)
        : data.logo_second,
      name_of_national_organization_governing_erc:
        data.does_the_country_have_a_national_organization_committee === 'true'
          ? data.name_of_national_organization_governing_erc
          : '',
    };
    return branding;
  },

  postSubmissionOptions: {
    onSuccess: async (data, { dispatch }) => {
      const { data: refetchedData } = await queryClient.fetchQuery(
        appSettingsQueryOption(false, { filter: `group_name=branding` }),
      );

      if (refetchedData?.results) {
        const transformedData = refetchedData?.results.map(
          ({ field_key, field_value, group_name, field_label }) => ({
            field_key: (field_key ?? '').toUpperCase(),
            field_value:
              field_key?.toLowerCase() ===
              'does_the_country_have_a_national_organization_committee'
                ? field_value === 'true'
                : field_key?.toLowerCase() === 'logo_first' ||
                    field_key?.toLowerCase() === 'logo_second'
                  ? String(field_value || '')
                  : String(field_value || ''),
            group_name: group_name ?? 'branding',
            field_label: field_label ?? field_key,
          }),
        ) as TAppSetting[];

        dispatch(fetchBrandingSuccess(transformedData));
      }

      notifications.show({
        id: 'app-setting-success',
        color: 'green',
        title: 'Success!',
        message: <Translation tkey="appSetting.submitSuccessMessage" />,
        autoClose: 3000,
        withCloseButton: true,
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: Branding });

export default BrandingForm;
