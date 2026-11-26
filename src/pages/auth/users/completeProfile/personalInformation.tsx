import { IListReponse, IResponse } from '@/interface/api.interface';
import { intialUserFormState } from '@/redux/initialStates';
import { setPersonalInformation } from '@/redux/slices/userform.slice';
import { RootState } from '@/redux/store';
import { AUTH_USER_PROFILE } from '@/route-names';
import { Country } from '@/validations/address.validation';
import {
  PersonalInformation,
  personalInformationSchema,
  TUser,
} from '@/validations/user.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { IWithFormOptions, PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { userProfileQueryOption } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  Avatar,
  Button,
  Center,
  FileButton,
  Flex,
  InputLabel,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowNarrowRight,
  IconCaretUpDownFilled,
  IconCheck,
  IconGenderFemale,
  IconGenderMale,
} from '@tabler/icons-react';
import { deepCopy } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import upload, { UploadResponse } from '@utils/uploadFile';
import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { personalInformationFormValueConverter } from '../utils';
import AddressFields from './AddressFields';
import EditProfileHeader from './editProfileHeader';

function PersonalInformationFields({
  form,
  mode,
}: PropsWithForm<PersonalInformation>) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { personalInformation: data, loading: isUserFormLoading } = useSelector(
    (state: RootState) => state.userForm,
  );
  const nationalityData = useFetch<'get', IListReponse<Country>>(
    '/countries/?limit=all',
    'get',
    {
      staleTime: Infinity,
    },
  );

  const nationalityOptions = useMemo(() => {
    const set = new Set(
      (nationalityData.data as IListReponse<Country>)?.data.results?.map(
        (country) => country.nationality,
      ),
    );
    return Array.from(set).sort();
  }, [(nationalityData.data as IListReponse<Country>)?.data.results]);

  const userMutation = useFetch<'post', PersonalInformation, IResponse<TUser>>(
    '/profiles/info/',
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: userProfileQueryOption().queryKey,
        });
        if (mode === 'create')
          navigate('/complete-profile/professional-information');
        if (mode === 'edit') navigate(AUTH_USER_PROFILE);
      },
    },
  );

  useEffect(() => {
    if (!isUserFormLoading) {
      const newData = deepCopy(data) as PersonalInformation;
      if (newData && newData.date_of_birth) {
        newData.date_of_birth = dayjs(newData.date_of_birth).format(
          'YYYY-MM-DD',
        );
      }

      form.setValues(newData);
      form.resetDirty(newData);
    }
  }, [isUserFormLoading]);

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          ...(spreadOnCondition(mode === 'edit', [
            {
              span: 12,
              type: 'text',
              id: 'first_name',
              label: 'First Name',
              placeholder: 'Write your first name',
              required: true,
            },
            {
              span: 12,
              type: 'text',
              id: 'middle_name',
              label: 'Middle Name',
              placeholder: 'Write your middle name',
            },
            {
              span: 12,
              type: 'text',
              id: 'last_name',
              label: 'Last Name',
              placeholder: 'Write your first name',
              required: true,
            },
          ]) as TFieldSet['fields']),
          {
            span: 12,
            id: 'date_of_birth',
            type: 'date-picker',
            label: 'Date of Birth',
            placeholder: 'Enter your date of birth',
            maxDate: dayjs().subtract(18, 'year').toDate(),
            minDate: dayjs().subtract(80, 'year').toDate(),
            value: form.values.date_of_birth
              ? dayjs(form.values.date_of_birth).format('YYYY-MM-DD')
              : undefined,
            displayPlaceholderForcefully: true,
            disabled: mode === 'edit',
          },
          {
            // span: 9,
            span: { base: 12, md: 9 },
            id: 'gender',
            type: 'segmented',
            label: 'Sex',
            fullWidth: true,
            disabled: mode === 'edit',
            required: true,
            data: [
              {
                value: 'male',
                label: (
                  <Center style={{ gap: 10 }}>
                    <IconGenderMale />
                    <Translation tkey="completeProfile.steps.personalInfo.male" />
                    {form.getValues().gender === 'male' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'female',
                label: (
                  <Center style={{ gap: 10 }}>
                    <IconGenderFemale />
                    <Translation tkey="completeProfile.steps.personalInfo.female" />
                    {form.getValues().gender === 'female' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'other',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Translation tkey="completeProfile.steps.personalInfo.other" />
                    {form.getValues().gender === 'other' && <IconCheck />}
                  </Center>
                ),
              },
            ],
          },
        ],
      },
    ],
    [form.getValues().gender, form.getValues().date_of_birth],
  );

  function handleSubmitPersonalInformation(values: PersonalInformation) {
    personalInformationFormValueConverter(values).then((body) => {
      userMutation.mutate(body);
    });

    if (location.pathname.includes('/edit-profile')) {
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Your profile has been successfully updated',
      });
    }
  }

  return (
    <>
      {mode === 'edit' && (
        <EditProfileHeader
          // @ts-expect-error - fix later
          onClick={form.onSubmit(handleSubmitPersonalInformation)}
        />
      )}
      <Stack gap={rem(0)}>
        <Title order={5}>Personal Details</Title>
        <Text c="dimmed" fz="body_s">
          Let us know more about you to get started.
        </Text>
      </Stack>
      {mode === 'edit' && (
        <Stack gap={0}>
          <InputLabel>Profile Photo</InputLabel>
          <Flex align="center" gap="md">
            <Avatar size="xl" src={form.getValues().image} />
            <FileButton
              onChange={(file: File | null) => {
                const acceptedExtension = file?.name
                  ?.split('.')
                  .pop()
                  ?.toLowerCase();

                if (
                  acceptedExtension &&
                  ___ACCEPTED_IMAGE_EXTENSIONS__.includes(
                    '.' + acceptedExtension,
                  )
                ) {
                  upload(file ? [file] : [], {
                    isProtected: false,
                    onChange(f, err) {
                      if (err) {
                        notifications.show({
                          title: 'Error',
                          message: 'Error uploading image',
                        });
                      } else {
                        notifications.show({
                          title: 'Success',
                          message: 'Image uploaded successfully',
                        });
                        form.setFieldValue(
                          'image',
                          (f as UploadResponse)?.file,
                        );
                      }
                    },
                  });
                } else {
                  notifications.show({
                    color: 'red',
                    title: 'Error',
                    message: 'Please select a valid image!',
                  });
                }
              }}
              accept={___ACCEPTED_IMAGE_EXTENSIONS__.join(',')}
            >
              {(props) => (
                <Button bg="gray.1" size="sm" variant="light" {...props}>
                  Change
                </Button>
              )}
            </FileButton>
          </Flex>
        </Stack>
      )}
      <FormGenerator fields={fieldSets} form={form} />
      <Stack
        bg="gray.0"
        p="sm"
        style={(theme) => ({
          borderRadius: theme.radius.xl,
        })}
      >
        <AddressFields
          withAsterisk
          legend={
            <Text fz="body_m" fw={500}>
              <Translation tkey="address.temporary" />
            </Text>
          }
          form={form}
          ids={[
            'temporary_address.country',
            'temporary_address.state',
            'temporary_address.city',
            'temporary_address.street_address',
          ]}
        />
        {form.getValues().is_different_address && (
          <AddressFields
            withAsterisk
            type="permanent"
            legend={
              <Text fz="body_m" fw={500}>
                <Translation tkey="address.permanent" />
              </Text>
            }
            form={form}
            ids={[
              'permanent_address.country',
              'permanent_address.state',
              'permanent_address.city',
              'permanent_address.street_address',
            ]}
          />
        )}
      </Stack>

      <Stack>
        <FormElements
          type="select"
          data={nationalityOptions}
          id="nationality"
          searchable={true}
          allowDeselect={false}
          rightSection={<IconCaretUpDownFilled size={16} color="#0D112666" />}
          label={
            <Translation tkey="completeProfile.steps.personalInfo.nationality" />
          }
          placeholder={t('completeProfile.steps.personalInfo.nationality')}
          required
          {...form.getInputProps('nationality')}
        />
        <FormElements
          type="phone"
          id="phone_number"
          data-testid="phone-number"
          country={form.getValues().temporary_address.country}
          label={t('completeProfile.steps.personalInfo.phoneNumber')}
          required
          placeholder={t('completeProfile.steps.personalInfo.phoneNumber')}
          {...form.getInputProps('phone_number')}
        />
        <FormElements
          type="file"
          id="government_id"
          label={t('completeProfile.steps.personalInfo.governmentId.label')}
          data-testid="government-id"
          description={t(
            'completeProfile.steps.personalInfo.governmentId.desc',
          )}
          uploadPlaceholder="IMAGE, PDF, DOCX."
          DropzoneProps={{
            accept: {
              'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
              'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
              'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
            },
          }}
          {...form.getInputProps('government_id')}
        />
        <FormElements
          type="file"
          id="file_signature"
          label={t('completeProfile.steps.personalInfo.signature.label')}
          description={t('completeProfile.steps.personalInfo.signature.desc')}
          uploadPlaceholder="IMAGE"
          fileSize="Max size: 2 MB"
          DropzoneProps={{
            accept: {
              'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
            },
          }}
          buttonContent={'Upload Signature'}
          {...form.getInputProps('file_signature')}
        />
      </Stack>
      <Flex justify="flex-end" w="100%">
        {mode === 'create' && (
          <Button
            type="submit"
            // @ts-expect-error work in progress
            onClick={form.onSubmit(handleSubmitPersonalInformation)}
            rightSection={<IconArrowNarrowRight size={24} />}
          >
            Continue
          </Button>
        )}
      </Flex>
    </>
  );
}

const commonFormOptions: IWithFormOptions<PersonalInformation> = {
  url: '/profiles/info/',
  name: 'personalInformationForm',
  mode: 'controlled',
  initialValues: deepCopy(intialUserFormState.personalInformation),
  onValuesChange(values, _previous, dispatch) {
    const data = {
      ...values,
      date_of_birth: values?.date_of_birth
        ? dayjs(values?.date_of_birth).toDate()
        : null,
    };
    dispatch(setPersonalInformation(data));
  },
  validationSchema: ({ location }) => personalInformationSchema({ location }),
  submitButton: {
    custom: true,
  },
};

const PersonalInformationForm = withForm<PersonalInformation>({
  ...commonFormOptions,
})({ Component: PersonalInformationFields });

export const PersonalInformationEditForm = withForm<PersonalInformation>({
  formMode: 'edit',
  ...commonFormOptions,
})({ Component: PersonalInformationFields });

export default PersonalInformationForm;
