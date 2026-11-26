import { IResponseError } from '@/interface/api.interface';
import { intialUserFormState } from '@/redux/initialStates';
import { setBankDetails } from '@/redux/slices/userform.slice';
import { RootState } from '@/redux/store';
import { AUTH_DASHBOARD, COMPLETE_PROFILE_ROUTE } from '@/route-names';
import {
  BANK_ACCOUNT_TYPES,
  BankDetails,
  bankDetailsSchema,
} from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { IWithFormOptions, PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import {
  Alert,
  Button,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowNarrowRight,
  IconCaretUpDownFilled,
  IconInfoCircleFilled,
} from '@tabler/icons-react';
import { deepCopy } from '@utils/objectUtils';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { bankDetailsFormSubmitHandler } from '../utils';
import EditProfileHeader from './editProfileHeader';

const T_KEY = 'completeProfile.steps.bankDetails';

function BankDetailsFields({ form, mode }: PropsWithForm<BankDetails>) {
  const { t } = useTranslation();
  const { bankDetails: data, loading: isUserFormLoading } = useSelector(
    (state: RootState) => state.userForm,
  );

  useEffect(() => {
    if (!isUserFormLoading) {
      const newData = deepCopy(data) as BankDetails;
      form.setValues(newData);
      form.resetDirty(newData);
    }
  }, [isUserFormLoading]);

  const accountTypeOptions = BANK_ACCOUNT_TYPES.map((value) => ({
    value,
    label: t(`${T_KEY}.accountTypes.${value}`),
  }));

  return (
    <>
      {mode === 'edit' && <EditProfileHeader />}
      <Stack gap={rem(0)}>
        <Title order={5}>
          <Translation tkey={`${T_KEY}.title`} />
        </Title>
        <Text c="dimmed" fz="body_s">
          <Translation tkey={`${T_KEY}.description`} />
        </Text>
      </Stack>
      <FormElements<'switch'>
        type="switch"
        id="add_bank_details"
        color="green"
        label={<Translation tkey={`${T_KEY}.toggle`} />}
        {...form.getInputProps('add_bank_details', { type: 'checkbox' })}
      />
      {form.getValues().add_bank_details && (
        <Stack
          bg="gray.0"
          p="sm"
          data-testid="bank-details-fields"
          style={(theme) => ({
            borderRadius: theme.radius.xl,
          })}
        >
          <Alert
            color="blue"
            fz="body_s"
            icon={<IconInfoCircleFilled />}
            data-testid="bank-details-disclaimer"
          >
            <Text fz="caption_l">
              <Translation tkey={`${T_KEY}.disclaimer`} />
            </Text>
          </Alert>
          <FormElements
            type="text"
            id="account_holder_name"
            label={t(`${T_KEY}.accountHolderName`)}
            placeholder={t(`${T_KEY}.accountHolderName`)}
            required
            {...form.getInputProps('account_holder_name')}
          />
          <FormElements
            type="text"
            id="bank_name"
            label={t(`${T_KEY}.bankName`)}
            placeholder={t(`${T_KEY}.bankName`)}
            required
            {...form.getInputProps('bank_name')}
          />
          <FormElements
            type="text"
            id="branch_name"
            label={t(`${T_KEY}.branchName`)}
            placeholder={t(`${T_KEY}.branchName`)}
            required
            {...form.getInputProps('branch_name')}
          />
          <FormElements
            type="text"
            id="account_number"
            inputMode="numeric"
            label={t(`${T_KEY}.accountNumber`)}
            placeholder={t(`${T_KEY}.accountNumber`)}
            required
            {...form.getInputProps('account_number')}
          />
          <FormElements
            type="select"
            id="account_type"
            data={accountTypeOptions}
            allowDeselect={false}
            rightSection={<IconCaretUpDownFilled size={16} color="#0D112666" />}
            label={t(`${T_KEY}.accountType`)}
            placeholder={t(`${T_KEY}.accountType`)}
            required
            {...form.getInputProps('account_type')}
          />
          <FormElements
            type="text"
            id="pan_number"
            inputMode="numeric"
            maxLength={9}
            label={t(`${T_KEY}.panNumber`)}
            placeholder={t(`${T_KEY}.panNumberPlaceholder`)}
            required
            {...form.getInputProps('pan_number')}
          />
        </Stack>
      )}
      {mode === 'create' && (
        <Flex justify="end">
          <Group>
            <Button
              variant="outline"
              component={Link}
              to={createRoutePath(
                { step: 'education-and-expertise' },
                COMPLETE_PROFILE_ROUTE,
              )}
            >
              <Translation tkey={`${T_KEY}.back`} />
            </Button>
            <Button
              type="submit"
              fw={500}
              rightSection={<IconArrowNarrowRight size={24} />}
            >
              <Translation tkey={`${T_KEY}.finish`} />
            </Button>
          </Group>
        </Flex>
      )}
    </>
  );
}

const commonFormOptions: IWithFormOptions<BankDetails> = {
  url: '',
  name: 'bankDetailsForm',
  mode: 'controlled',
  initialValues: deepCopy(intialUserFormState.bankDetails),
  onValuesChange(values, _previous, dispatch) {
    dispatch(setBankDetails(values));
  },
  validationSchema: bankDetailsSchema as unknown as z.ZodSchema<BankDetails>,
  submitButton: {
    custom: true,
  },
};

const BankDetailsForm = withForm<BankDetails>({
  ...commonFormOptions,
  customSubmitHandler: async (data, { navigate }) => {
    try {
      if (data.add_bank_details) {
        await bankDetailsFormSubmitHandler(data as BankDetails);
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: <Translation tkey={`${T_KEY}.saved`} />,
        });
      }
      navigate(AUTH_DASHBOARD);
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  },
})({ Component: BankDetailsFields });

export const BankDetailsEditForm = withForm<BankDetails>({
  formMode: 'edit',
  ...commonFormOptions,
})({ Component: BankDetailsFields });

export default BankDetailsForm;
