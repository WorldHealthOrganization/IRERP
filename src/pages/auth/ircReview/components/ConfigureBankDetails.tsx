import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IBankDetails,
  IConfigureBankDetailsListPayload,
  IProtocolFeePayload,
} from '@/interface/irc-configuration.interface';
import { IRC } from '@/interface/irc.interface';
import {
  configureBankDetailsSchema,
  TBankDetailsItem,
  TConfigureBankDetails,
} from '@/validations/configureBankDetails.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import useIrc, { ircQueryOption } from '@hooks/useIrc';
import useIrcBankDetails from '@hooks/useIrcBankDetails';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconBuildingBank, IconPlus, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { UploadResponse } from '@utils/uploadFile';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

const CONFIGURE_BANK_DETAILS_MODAL_ID = 'configureBankDetailsModal';

const emptyBankDetails: TBankDetailsItem = {
  bank_name: '',
  account_name: '',
  account_number: '',
  account_qr: null,
  id: null,
};

function transformData(
  data: TConfigureBankDetails,
  ircId: string | undefined,
): IConfigureBankDetailsListPayload {
  return data.bank_details.map((bank) => ({
    id: bank.id as ID,
    bank_name: bank.bank_name,
    account_name: bank.account_name,
    account_number: bank.account_number,
    account_qr:
      Array.isArray(bank.account_qr) && bank.account_qr.length > 0
        ? (bank.account_qr as UploadResponse[]).map((file) => file?.id)
        : null,
    irc: Number(ircId),
  }));
}

export default function ConfigureBankDetails() {
  const { id } = useParams();
  const protocolAppSettings = useAppSettings('protocol_settings');
  const form = useForm<TConfigureBankDetails>({
    mode: 'controlled',
    initialValues: {
      free_for_student_protocol: false,
      free_for_non_student_protocol: false,
      bank_details: [emptyBankDetails],
    },
    validate: zodResolver(configureBankDetailsSchema),
  });

  const bankDetailsData = useIrcBankDetails(id as ID);
  const isProtocolPaymentRequired =
    !!protocolAppSettings?.settings?.protocol_payment_required;
  const saveBankDetailsMutation = useFetch<
    'post',
    IConfigureBankDetailsListPayload,
    IResponse<IBankDetails[]>
  >(`/configure-bank-details/bulk/`, 'post');

  const updateProtocolFeeMutation = useFetch<
    'patch',
    IProtocolFeePayload,
    IResponse<IRC>
  >(`/irc/${id}/fee-flags/`, 'patch');

  const { data: ircData } = useIrc({ ircId: id as ID });

  useEffect(() => {
    if (bankDetailsData?.isFetched) {
      const list = bankDetailsData?.data?.data?.results;
      if (Array.isArray(list) && list.length > 0) {
        form.setValues({
          bank_details: list.map((bank) => ({
            id: bank.id ?? null,
            bank_name: bank.bank_name ?? '',
            account_name: bank.account_name ?? '',
            account_number: bank.account_number ?? '',
            account_qr: bank.account_qr ?? null,
          })),
        });
      } else {
        form.setValues({ bank_details: [{ ...emptyBankDetails }] });
      }
    }
  }, [bankDetailsData?.data?.data, bankDetailsData?.isFetched]);

  useEffect(() => {
    const irc = ircData?.data;
    if (irc) {
      form.setValues({
        free_for_student_protocol: irc.free_for_student_protocol ?? false,
        free_for_non_student_protocol:
          irc.free_for_non_student_protocol ?? false,
      });
    }
  }, [ircData?.data]);

  const handleAddBank = () => {
    form.insertListItem('bank_details', { ...emptyBankDetails });
  };

  const handleRemoveBank = (index: number) => {
    form.removeListItem('bank_details', index);
  };

  function handleSubmit(values: TConfigureBankDetails) {
    try {
      saveBankDetailsMutation.mutate(transformData(values, id), {
        onSuccess: () => {
          updateProtocolFeeMutation.mutate(
            {
              free_for_student_protocol: values.free_for_student_protocol,
              free_for_non_student_protocol:
                values.free_for_non_student_protocol,
            },
            {
              onSuccess: () => {
                queryClient.refetchQueries({
                  queryKey: ircQueryOption(id as ID).queryKey,
                });
                notifications.show({
                  color: 'green',
                  title: 'Success!',
                  message: t('configureBankDetails.successMsg'),
                });
                modals.close(CONFIGURE_BANK_DETAILS_MODAL_ID);
              },
              onError: (error) => {
                if (error?.error) {
                  toastError(
                    (error as unknown as AxiosError).response
                      ?.data as IResponseError,
                  );
                }
              },
            },
          );
        },
        onError: (error) => {
          if (error?.error) {
            toastError(
              (error as unknown as AxiosError).response?.data as IResponseError,
            );
          }
        },
      });
    } catch (err) {
      toastError(err as never);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap={rem(20)}>
        <Stack gap={rem(4)}>
          <Group justify="space-between" w="full">
            <Title fz="body_m" fw={500}>
              <Translation tkey="configureBankDetails.title" />
            </Title>
            <ActionIcon
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              top={rem(-1)}
              onClick={() => modals.close(CONFIGURE_BANK_DETAILS_MODAL_ID)}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            <Translation tkey="configureBankDetails.description" />
          </Text>
        </Stack>

        {isProtocolPaymentRequired && (
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <FormElements
                id="free_for_student_protocol"
                type="switch"
                label={t('configureBankDetails.freeForStudentProtocol')}
                description={t(
                  'configureBankDetails.freeForStudentProtocolDescription',
                )}
                {...form.getInputProps('free_for_student_protocol', {
                  type: 'checkbox',
                })}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <FormElements
                id="free_for_non_student_protocol"
                type="switch"
                label={t('configureBankDetails.freeForNonStudentProtocol')}
                description={t(
                  'configureBankDetails.freeForNonStudentProtocolDescription',
                )}
                {...form.getInputProps('free_for_non_student_protocol', {
                  type: 'checkbox',
                })}
              />
            </Grid.Col>
          </Grid>
        )}

        <Stack gap={rem(16)}>
          {form.values.bank_details.map((_, index) => (
            <Paper key={index} p={rem(16)} bg="gray.0" radius="xl">
              <Stack gap={rem(12)}>
                <Group justify="space-between" align="center">
                  <Group gap={rem(8)} align="center">
                    <ThemeIcon
                      size={24}
                      radius="md"
                      variant="light"
                      color="blue"
                    >
                      <IconBuildingBank size={14} />
                    </ThemeIcon>
                    <Text fz="body_s" fw={600} c="gray.11">
                      <Translation
                        tkey="configureBankDetails.bankDetailsLabel"
                        options={{ bank: index + 1 }}
                      />
                    </Text>
                  </Group>
                  {form.values.bank_details.length > 1 && index > 0 && (
                    <ActionIcon
                      radius="md"
                      variant="default"
                      c="gray"
                      size={rem(26)}
                      disabled={form.values.bank_details.length === 1}
                      title={t('configureBankDetails.removeBankBtn')}
                      onClick={() => handleRemoveBank(index)}
                    >
                      <IconX size={14} stroke={2} />
                    </ActionIcon>
                  )}
                </Group>

                <Grid gutter="sm">
                  <Grid.Col span={6}>
                    <FormElements
                      type="text"
                      id={`bank_details.${index}.bank_name`}
                      label={t('configureBankDetails.bankName')}
                      placeholder={t(
                        'configureBankDetails.bankNamePlaceholder',
                      )}
                      withAsterisk
                      {...form.getInputProps(`bank_details.${index}.bank_name`)}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <FormElements
                      type="text"
                      id={`bank_details.${index}.account_name`}
                      label={t('configureBankDetails.accountName')}
                      placeholder={t(
                        'configureBankDetails.accountNamePlaceholder',
                      )}
                      withAsterisk
                      {...form.getInputProps(
                        `bank_details.${index}.account_name`,
                      )}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <FormElements
                      type="text"
                      inputMode="numeric"
                      id={`bank_details.${index}.account_number`}
                      label={t('configureBankDetails.accountNumber')}
                      placeholder={t(
                        'configureBankDetails.accountNumberPlaceholder',
                      )}
                      withAsterisk
                      {...form.getInputProps(
                        `bank_details.${index}.account_number`,
                      )}
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <FormElements
                      id={`bank_details.${index}.account_qr`}
                      type="browse-file"
                      accept={___ACCEPTED_IMAGE_EXTENSIONS__.join(',')}
                      maxSize={5 * 1024 * 1024}
                      label={t('configureBankDetails.accountQr')}
                      description={t(
                        'configureBankDetails.accountQrDescription',
                      )}
                      uploadPlaceholder={t(
                        'configureBankDetails.accountQrPlaceholder',
                      )}
                      multiple={false}
                      {...form.getInputProps(
                        `bank_details.${index}.account_qr`,
                      )}
                    />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Paper>
          ))}
        </Stack>

        <Button
          variant="default"
          fz="caption_l"
          size="sm"
          fw={500}
          leftSection={
            <ThemeIcon variant="subtle" size={16} c="gray">
              <IconPlus />
            </ThemeIcon>
          }
          onClick={handleAddBank}
        >
          {t('configureBankDetails.addBankBtn')}
        </Button>

        <Group justify="flex-end" gap={rem(8)} w="full">
          <Button
            variant="default"
            fw={500}
            fz="caption_l"
            type="button"
            size="sm"
            onClick={() => modals.close(CONFIGURE_BANK_DETAILS_MODAL_ID)}
          >
            {t('configureBankDetails.cancelBtn')}
          </Button>
          <Button
            variant="filled"
            fw={500}
            fz="caption_l"
            type="submit"
            size="sm"
            loading={
              saveBankDetailsMutation.isPending ||
              updateProtocolFeeMutation.isPending
            }
          >
            {t('configureBankDetails.saveBtn')}
          </Button>
        </Group>

        {import.meta.env.DEV && (
          <FormValues form={form} mode="controlled" formState={null} />
        )}
      </Stack>
    </form>
  );
}

export function openConfigureBankDetailsModal() {
  modals.open({
    modalId: CONFIGURE_BANK_DETAILS_MODAL_ID,
    withCloseButton: false,
    size: rem(620),
    centered: true,
    children: <ConfigureBankDetails />,
  });
}
