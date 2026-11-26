import { IListReponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import {
  platformConfigurationSchema,
  TPlatformConfiguration,
} from '@/validations/platform.validation';
import { Training } from '@/validations/traning.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useAppSettings, {
  appSettingsQueryOption,
  usePlatformSettings,
} from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Loader,
  rem,
  ScrollAreaAutosize,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect, useMemo } from 'react';
import Sidebar from './Sidebar';

const IrcApproval = ({
  form,
  mutation,
}: PropsWithForm<TPlatformConfiguration>) => {
  const { t } = useTranslation();

  const settings = useAppSettings(false, {
    filter: `group_name=irc_approval&limit=all`,
  });

  const dynamicIrcName = usePlatformSettings();

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 350;
    }
  });

  const handleDiscard = () => {
    form.reset();
  };

  const trainings = useFetch<'get', IListReponse<Training>>(
    '/training-certificates/',
    'get',
  );
  const trainingOptions = useMemo(() => {
    const options = trainings.data?.data?.results?.map(
      (training: { id?: string | number; label?: string }) => ({
        value: String(training.id ?? ''),
        label: training.label || '',
      }),
    );

    if (Array.isArray(options)) {
      const filteredOptions = options.filter(
        (item) =>
          item.label !== 'Others' && item.label !== 'Research Ethics Training',
      );
      return filteredOptions;
    }

    return [];
  }, [trainings.data?.data?.results]);

  const isNonAffiliated = form.values.irc_require_non_affiliated_members;
  const isGenderDiversity = form.values.irc_gender_diversity;

  useEffect(() => {
    const rawResult =
      settings.data?.data.results?.reduce(
        (
          acc: { [x: string]: string | number | boolean | string[] | null },
          curr: {
            field_key?: string;
            field_value?: string | number | boolean | string[] | null;
            [key: string]: unknown;
          },
        ) => {
          if (!curr.field_key) return acc;
          const key = curr.field_key.toLowerCase();

          let value: string[] | boolean | string | number | null = '';

          if (Array.isArray(curr.field_value)) {
            value = curr.field_value;
          } else if (typeof curr.field_value === 'string') {
            try {
              value = JSON.parse(curr.field_value.replace(/'/g, '"'));
            } catch {
              value = curr.field_value;
            }
          } else if (
            typeof curr.field_value === 'boolean' ||
            typeof curr.field_value === 'number'
          ) {
            value = curr.field_value;
          }

          const booleanKeys = new Set([
            'required_otp_login',
            'irc_gender_diversity',
            'irc_require_odd_numbers',
            'irc_require_payment_proof',
            'irc_require_physical_visit',
            'irc_require_non_affiliated_members',
            'payment_for_physical_visit',
            'restrict_irc_participation',
          ]);

          const stringArrayKeys = new Set([
            'admin_training_requirements',
            'chair_training_requirements',
            'secretary_training_requirements',
            'member_training_requirements',
          ]);

          const numberKeys = new Set([
            'irc_min_member',
            'irc_max_member',
            'irc_max_member_can_join',
            'irc_require_non_affiliated_members_number',
            'irc_min_male',
            'irc_min_female',
            'min_research_required', // include this if you need to parse it
          ]);

          if (booleanKeys.has(key)) {
            value = value === 'true' || value === true;
          }

          if (numberKeys.has(key)) {
            const num = value === '' ? null : Number(value);
            value = !isNaN(num ?? 0) ? num : 0;
          }

          if (stringArrayKeys.has(key)) {
            if (Array.isArray(value)) {
              value = value.map(String);
            } else if (typeof value === 'string') {
              value = value ? [value] : [];
            }
          }

          acc[key] = value;
          return acc;
        },
        {},
      ) ?? {};

    // Separate derived value
    const derivedFields: Record<string, unknown> = {};
    const minResearch = Number(rawResult['min_research_required']);
    derivedFields['is_min_research'] = minResearch > 0;

    const result = {
      ...rawResult,
      ...derivedFields,
    };

    form.setValues(result);
    form.resetDirty(rawResult as TPlatformConfiguration);
  }, [settings?.data]);

  const isFormLoading = settings?.isLoading || mutation?.isPending;
  return (
    <>
      {settings.isLoading ? (
        <Center>
          <Loader color="blue" />
        </Center>
      ) : (
        <>
          <ScrollAreaAutosize
            mx="auto"
            w="full"
            h="calc(100vh - 232px)"
            scrollbars="y"
            offsetScrollbars="y"
          >
            <Group w={rem(720)}>
              <Stack justify="center" gap={rem(16)}>
                <Stack gap={0}>
                  <Text fz={'body_m'} fw={500}>
                    <Translation
                      tkey="ircApproval.title"
                      options={{
                        IRC: dynamicIrcName?.settings.erc_name || 'IRC',
                      }}
                    />
                  </Text>
                  <Text fz={'caption_l'} fw={400} c={'gray.7'}>
                    <Translation
                      tkey="ircApproval.description"
                      options={{
                        IRC: dynamicIrcName?.settings?.erc_name || 'IRC',
                      }}
                    />
                  </Text>
                </Stack>
                <Divider />

                <Stack gap={16}>
                  <Stack gap={16}>
                    <Text fz="body_s" fw={500}>
                      <Translation tkey="ircApproval.roleBaseTraining.title" />
                    </Text>
                    <HelperText
                      helperText={
                        <Translation
                          tkey="ircApproval.roleBaseTraining.helper"
                          options={{
                            IRC: dynamicIrcName?.settings?.erc_name,
                          }}
                        />
                      }
                    />
                    <Skeleton visible={isFormLoading}>
                      <FormElements<'multi-select'>
                        id="admin_training_requirements"
                        type="multi-select"
                        label={
                          <Translation tkey="ircApproval.roleBaseTraining.adminLabel" />
                        }
                        placeholder={t(
                          'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
                        )}
                        classNames={{
                          pillsList: 'custom-pillsList-override',
                        }}
                        styles={(theme) => {
                          return {
                            pill: {
                              backgroundColor: theme.colors.blue[1],
                              color: theme.colors.blue[10],
                            },

                            inputField: {
                              display: 'block',
                            },
                            pillsList: {
                              flexDirection: 'row',
                            },
                          };
                        }}
                        {...form.getInputProps('admin_training_requirements')}
                        data={trainingOptions}
                      />
                    </Skeleton>

                    <Skeleton visible={isFormLoading}>
                      <FormElements<'multi-select'>
                        id="chair_training_requirements"
                        type="multi-select"
                        label={
                          <Translation tkey="ircApproval.roleBaseTraining.chairLabel" />
                        }
                        placeholder={t(
                          'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
                        )}
                        classNames={{
                          pillsList: 'custom-pillsList-override',
                        }}
                        styles={(theme) => {
                          return {
                            pill: {
                              backgroundColor: theme.colors.blue[1],
                              color: theme.colors.blue[10],
                            },

                            inputField: {
                              display: 'block',
                            },
                            pillsList: {
                              flexDirection: 'row',
                            },
                          };
                        }}
                        data={trainingOptions}
                        {...form.getInputProps('chair_training_requirements')}
                      />
                    </Skeleton>
                    <Skeleton visible={isFormLoading}>
                      <FormElements<'multi-select'>
                        id="secretary_training_requirements"
                        type="multi-select"
                        label={
                          <Translation tkey="ircApproval.roleBaseTraining.secretaryLabel" />
                        }
                        placeholder={t(
                          'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
                        )}
                        classNames={{
                          pillsList: 'custom-pillsList-override',
                        }}
                        styles={(theme) => {
                          return {
                            pill: {
                              backgroundColor: theme.colors.blue[1],
                              color: theme.colors.blue[10],
                            },

                            inputField: {
                              display: 'block',
                            },
                            pillsList: {
                              flexDirection: 'row',
                            },
                          };
                        }}
                        data={trainingOptions}
                        {...form.getInputProps(
                          'secretary_training_requirements',
                        )}
                      />
                    </Skeleton>
                    <Skeleton visible={isFormLoading}>
                      <FormElements<'multi-select'>
                        id="member_training_requirements"
                        type="multi-select"
                        label={
                          <Translation tkey="ircApproval.roleBaseTraining.memberLabel" />
                        }
                        placeholder={t(
                          'completeProfile.steps.educationAndExpertise.trainingsAndCertificates.trainingCertificatePlaceholder',
                        )}
                        classNames={{
                          pillsList: 'custom-pillsList-override',
                        }}
                        styles={(theme) => {
                          return {
                            pill: {
                              backgroundColor: theme.colors.blue[1],
                              color: theme.colors.blue[10],
                            },

                            inputField: {
                              display: 'block',
                            },
                            pillsList: {
                              flexDirection: 'row',
                            },
                          };
                        }}
                        data={trainingOptions}
                        {...form.getInputProps('member_training_requirements')}
                      />
                    </Skeleton>
                  </Stack>

                  <Divider />

                  <Text fz="body_s" fw={500}>
                    <Translation tkey="ircApproval.membership.title" />
                  </Text>

                  <Stack gap={0}>
                    <Flex gap={16}>
                      <Skeleton visible={isFormLoading} w={'50%'}>
                        <FormElements
                          id="irc_min_member"
                          label={
                            <Translation tkey="ircApproval.memberInput.minInputLabel" />
                          }
                          type="number"
                          {...form.getInputProps('irc_min_member')}
                        />
                      </Skeleton>
                      <Skeleton visible={isFormLoading} w={'50%'}>
                        <FormElements
                          id="irc_max_member"
                          value={form.getValues().irc_max_member}
                          label={
                            <Translation tkey="ircApproval.memberInput.maxInputLabel" />
                          }
                          type="number"
                          {...form.getInputProps('irc_max_member')}
                        />
                      </Skeleton>
                    </Flex>
                    <HelperText
                      helperText={
                        <Translation
                          tkey="ircApproval.memberInput.info"
                          options={{
                            IRC: dynamicIrcName?.settings?.erc_name,
                          }}
                        />
                      }
                    />
                  </Stack>
                </Stack>

                <Stack gap={rem(8)}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="irc_require_non_affiliated_members"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.requireNon.label" />
                      }
                      {...form.getInputProps(
                        'irc_require_non_affiliated_members',
                        {
                          type: 'checkbox',
                        },
                      )}
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>,
                      ) => {
                        const checked = event.currentTarget.checked;
                        if (
                          checked &&
                          !form.getValues()
                            .irc_require_non_affiliated_members_number
                        ) {
                          form.setFieldValue(
                            'irc_require_non_affiliated_members_number',
                            1,
                          );
                        } else {
                          form.setFieldValue(
                            'irc_require_non_affiliated_members_number',
                            0,
                          );
                        }
                        form.setFieldValue(
                          'irc_require_non_affiliated_members',
                          checked,
                        );
                      }}
                    />
                    {isNonAffiliated && (
                      <Stack gap={0} ml={rem(50)}>
                        <FormElements
                          w={'75%'}
                          id="irc_require_non_affiliated_members_number"
                          type="number"
                          value={
                            form.getValues()
                              .irc_require_non_affiliated_members_number
                          }
                          label={
                            <Translation tkey="ircApproval.requireNon.inputLabel" />
                          }
                          {...form.getInputProps(
                            'irc_require_non_affiliated_members_number',
                          )}
                        />
                        <HelperText
                          helperText={
                            <Translation tkey="ircApproval.requireNon.info" />
                          }
                        />
                      </Stack>
                    )}
                  </Skeleton>
                </Stack>

                <Stack gap={rem(8)}>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="irc_gender_diversity"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.requireGender.label" />
                      }
                      {...form.getInputProps('irc_gender_diversity', {
                        type: 'checkbox',
                      })}
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>,
                      ) => {
                        const checked = event.currentTarget.checked;
                        if (
                          checked &&
                          !form.getValues().irc_min_male &&
                          !form.getValues().irc_min_female
                        ) {
                          form.setFieldValue('irc_min_male', 1);
                          form.setFieldValue('irc_min_female', 1);
                        } else {
                          form.setFieldValue('irc_min_male', 0);
                          form.setFieldValue('irc_min_female', 0);
                        }
                        form.setFieldValue('irc_gender_diversity', checked);
                      }}
                    />
                  </Skeleton>

                  {isGenderDiversity && (
                    <Stack gap={0} ml={rem(50)}>
                      <Flex gap={16} w={'full'}>
                        <Skeleton visible={isFormLoading} w={'50%'}>
                          <FormElements
                            id="irc_min_male"
                            label={
                              <Translation tkey="ircApproval.requireGender.maleInputLabel" />
                            }
                            type="number"
                            {...form.getInputProps('irc_min_male')}
                          />
                        </Skeleton>
                        <Skeleton visible={isFormLoading} w={'50%'}>
                          <FormElements
                            id="irc_min_female"
                            label={
                              <Translation tkey="ircApproval.requireGender.femaleInputLabel" />
                            }
                            type="number"
                            {...form.getInputProps('irc_min_female')}
                          />
                        </Skeleton>
                      </Flex>

                      <HelperText
                        helperText={
                          <Translation tkey="ircApproval.requireGender.info" />
                        }
                      />
                    </Stack>
                  )}
                </Stack>

                <Stack>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="irc_require_odd_numbers"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.requireOddMember.label" />
                      }
                      description={
                        <Translation tkey="ircApproval.requireOddMember.description" />
                      }
                      {...form.getInputProps('irc_require_odd_numbers', {
                        type: 'checkbox',
                      })}
                    />
                  </Skeleton>
                </Stack>
                <Divider />
                <Stack>
                  <Text fz={'body_s'} fw={500}>
                    <Translation
                      tkey="ircApproval.participantLimit.title"
                      options={{
                        IRC: dynamicIrcName?.settings?.erc_name || 'IRC',
                      }}
                    />
                  </Text>
                  <Group>
                    <Skeleton visible={isFormLoading}>
                      <FormElements
                        w={'50%'}
                        id="irc_max_member_can_join"
                        value={form.getValues().irc_max_member_can_join}
                        type="number"
                        label={
                          <Translation
                            tkey="ircApproval.participantLimit.maxLabel"
                            options={{
                              IRC: dynamicIrcName?.settings?.erc_name,
                            }}
                          />
                        }
                        {...form.getInputProps('irc_max_member_can_join')}
                      />
                    </Skeleton>
                  </Group>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="is_min_research"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.minResearch.label" />
                      }
                      {...form.getInputProps('is_min_research', {
                        type: 'checkbox',
                      })}
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>,
                      ) => {
                        const checked = event.currentTarget.checked;
                        if (
                          checked &&
                          !form.getValues().min_research_required
                        ) {
                          form.setFieldValue('min_research_required', 10);
                        } else {
                          form.setFieldValue('min_research_required', 0);
                        }
                        form.setFieldValue('is_min_research', checked);
                      }}
                    />
                  </Skeleton>

                  {form.values.is_min_research && (
                    <Skeleton visible={isFormLoading}>
                      <FormElements
                        w="75%"
                        ml={rem(50)}
                        id="min_research_required"
                        type="number"
                        label={
                          <Translation tkey="ircApproval.minResearchField.label" />
                        }
                        {...form.getInputProps('min_research_required')}
                      />
                    </Skeleton>
                  )}
                </Stack>

                <Divider />

                <Stack>
                  <Text fz={'body_s'} fw={500}>
                    <Translation tkey="ircApproval.verification.title" />
                  </Text>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="irc_require_payment_proof"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.verification.paymentLabel" />
                      }
                      description={
                        <Translation
                          tkey="ircApproval.verification.paymentDescription"
                          options={{
                            IRC: dynamicIrcName?.settings?.erc_name,
                          }}
                        />
                      }
                      {...form.getInputProps('irc_require_payment_proof', {
                        type: 'checkbox',
                      })}
                    />
                  </Skeleton>
                  <Skeleton visible={isFormLoading}>
                    <FormElements
                      id="irc_require_physical_visit"
                      type="switch"
                      label={
                        <Translation tkey="ircApproval.verification.physicalLabel" />
                      }
                      description={
                        <Translation tkey="ircApproval.verification.physicalDescription" />
                      }
                      {...form.getInputProps('irc_require_physical_visit', {
                        type: 'checkbox',
                      })}
                    />
                  </Skeleton>
                  {!!form.getValues().irc_require_physical_visit && (
                    <Skeleton visible={isFormLoading}>
                      <FormElements
                        id="payment_for_physical_visit"
                        type="switch"
                        // ml={rem(50)}
                        label={
                          <Translation tkey="ircApproval.verification.paymentPhysicalVisit" />
                        }
                        description={
                          <Translation tkey="ircApproval.paymentToggle" />
                        }
                        {...form.getInputProps('payment_for_physical_visit', {
                          type: 'checkbox',
                        })}
                      />
                    </Skeleton>
                  )}
                </Stack>
              </Stack>
            </Group>
          </ScrollAreaAutosize>
          <Divider />
          <Group gap={8}>
            <Button variant="light" c={'black'} onClick={handleDiscard}>
              {<Translation tkey="ircApproval.discardBtn" />}
            </Button>

            <Button
              leftSection={<IconDeviceFloppy />}
              type="submit"
              disabled={!form.isDirty()}
              loading={mutation?.isPending}
            >
              <Translation tkey="ircApproval.saveBtn" />
            </Button>
          </Group>
        </>
      )}
    </>
  );
};

const IrcApprovalForm = withForm<TPlatformConfiguration>({
  url: 'app-settings',
  mode: 'controlled',
  validationSchema: platformConfigurationSchema,
  submitButton: {
    custom: true,
  },

  transformData: (values) => {
    const { is_min_research: _is_min_research, ...rest } = values;

    // Ensure consistency with logic in useEffect
    const requirePhysicalVisit = values.irc_require_physical_visit;
    const paymentForPhysicalVisit = requirePhysicalVisit
      ? values.payment_for_physical_visit
      : false;

    return {
      ...rest,
      irc_require_non_affiliated_members:
        values.irc_require_non_affiliated_members ? 'true' : 'false',
      irc_require_payment_proof: values.irc_require_payment_proof
        ? 'true'
        : 'false',
      irc_gender_diversity: values.irc_gender_diversity ? 'true' : 'false',
      irc_require_physical_visit: requirePhysicalVisit ? 'true' : 'false',
      irc_require_odd_numbers: values.irc_require_odd_numbers
        ? 'true'
        : 'false',
      payment_for_physical_visit: paymentForPhysicalVisit ? 'true' : 'false',
      restrict_irc_participation: values.restrict_irc_participation
        ? 'true'
        : 'false',
      irc_require_non_affiliated_members_number:
        values.irc_require_non_affiliated_members
          ? values.irc_require_non_affiliated_members_number
          : 0,
      irc_min_male: values.irc_gender_diversity ? values.irc_min_male : 0,
      irc_min_female: values.irc_gender_diversity ? values.irc_min_female : 0,
      admin_training_requirements: JSON.stringify(
        values.admin_training_requirements,
      ),
      chair_training_requirements: JSON.stringify(
        values.chair_training_requirements,
      ),
      secretary_training_requirements: JSON.stringify(
        values.secretary_training_requirements,
      ),
      member_training_requirements: JSON.stringify(
        values.member_training_requirements,
      ),
    };
  },

  postSubmissionOptions: {
    onSuccess: async () => {
      await queryClient.ensureQueryData(
        appSettingsQueryOption(false, { filter: `group_name=irc_approval` }),
      );
      queryClient.invalidateQueries(
        appSettingsQueryOption(false, { filter: `group_name=irc_approval` }),
      );
      queryClient.refetchQueries({
        queryKey: ['/app-settings/'],
      });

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
})({ Component: IrcApproval });

const IrcApprovalContainer = () => {
  return (
    <Sidebar>
      <IrcApprovalForm />
    </Sidebar>
  );
};

export default IrcApprovalContainer;
