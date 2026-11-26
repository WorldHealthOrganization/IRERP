import { IResponse } from '@/interface/api.interface';
import { intialUserFormState } from '@/redux/initialStates';
import { setProfesssionalInformation } from '@/redux/slices/userform.slice';
import { RootState } from '@/redux/store';
import { AUTH_USER_PROFILE } from '@/route-names';
import {
  PersonalInformation,
  ProfessionalInformation,
  professionalInformationSchema,
  TUser,
} from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { IWithFormOptions, PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import { userProfileQueryOption } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  Alert,
  Button,
  Center,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAlertCircleFilled,
  IconArrowNarrowRight,
  IconCheck,
  IconPlus,
} from '@tabler/icons-react';
import { deepCopy } from '@utils/objectUtils';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { professionalInformationFormValueConverter } from '../utils';
import InstituteFields from './InstituteFields';
import EditProfileHeader from './editProfileHeader';

function ProfessionalInformationFields({
  form,
  mode,
}: PropsWithForm<ProfessionalInformation>) {
  const theme = useMantineTheme();
  const { professionalInformation: data, loading: isUserFormLoading } =
    useSelector((state: RootState) => state.userForm);

  useEffect(() => {
    if (!isUserFormLoading) {
      form.setValues(deepCopy(data));
      form.resetDirty(deepCopy(data));
    }
  }, [isUserFormLoading]);

  function addInstituteFields() {
    if (form.getValues().institutions.length < 3) {
      form.insertListItem('institutions', {
        institution: '',
        working_status: 'faculty',
        department: '',
        degree: '',
        designation: '',
        current_status: '',
      });
    }
  }

  const removeInstituteFields = (index: number) => {
    if (form.getValues().institutions.length > 1) {
      form.removeListItem('institutions', index);
    }
  };

  const personalDetail = useFetch<'get', PersonalInformation, IResponse<TUser>>(
    '/profiles/info/',
    'get',
  );

  const previousExperience = useFetch<'post', { previous_experience: string }>(
    `/profiles/info/`,
    'post',
  );

  const personalInfo = personalDetail?.data?.data;
  useEffect(() => {
    if (personalInfo && !form.getValues().previous_experience) {
      form.setFieldValue(
        'previous_experience',
        personalInfo.previous_experience || '',
      );
    }
  }, [personalInfo]);

  return (
    <>
      {mode === 'edit' && <EditProfileHeader />}
      <Stack gap={2}>
        <Title order={5}>
          <Translation tkey="completeProfile.steps.professionalInfo.title" />
        </Title>
        <Text fz="body_s" c={'dimmed'}>
          <Translation tkey="completeProfile.steps.professionalInfo.description" />
        </Text>
      </Stack>
      <FormElements<'segmented'>
        id="is_affiliated_with_institution"
        label={
          <Translation tkey="completeProfile.steps.professionalInfo.is_affiliated_with_institution" />
        }
        type="segmented"
        transitionDuration={400}
        transitionTimingFunction="linear"
        data={[
          {
            value: 'yes',
            label: (
              <Center style={{ gap: 10 }} w={rem(60)}>
                <Text>Yes</Text>
                {form.getValues().is_affiliated_with_institution === 'yes' && (
                  <IconCheck />
                )}
              </Center>
            ),
          },
          {
            value: 'no',
            label: (
              <Center style={{ gap: 10 }} w={rem(60)}>
                <Text>No</Text>
                {form.getValues().is_affiliated_with_institution === 'no' && (
                  <IconCheck />
                )}
              </Center>
            ),
          },
        ]}
        {...form.getInputProps('is_affiliated_with_institution')}
        onChange={(value) => {
          if (value === 'yes') {
            if (form.getValues().institutions.length < 1) {
              addInstituteFields();
            }
          } else if (value === 'no') {
            form.setFieldValue('institutions', []);
          }
          form.setFieldValue('is_affiliated_with_institution', value);
        }}
        required
      />
      {form.getValues().is_affiliated_with_institution === 'yes' && (
        <Stack>
          {form.getValues().institutions.length > 0 &&
            form
              .getValues()
              .institutions.map((_institute, index) => (
                <InstituteFields
                  mode={mode}
                  key={index}
                  form={form}
                  index={index}
                  institutionValues={_institute}
                  isRemovable={index > 0}
                  removeInstituteFields={removeInstituteFields}
                />
              ))}
          {form.getValues().institutions.length < 3 && (
            <Flex justify={'start'}>
              <Button
                variant="default"
                fz="caption_l"
                fw="500"
                leftSection={<IconPlus size={18} />}
                onClick={addInstituteFields}
                disabled={form.getValues().institutions.length >= 3}
              >
                Add another institution
              </Button>
            </Flex>
          )}
          {form.getValues().institutions.length >= 3 && (
            <Alert
              variant="outline"
              color="gray.3"
              title="Info"
              icon={<IconAlertCircleFilled size={18} color="blue" />}
              styles={{
                title: {
                  color: 'black',
                  fontSize: theme.fontSizes.body_s,
                  fontWeight: 500,
                },
              }}
            >
              <Text c="dimmed" fz="caption_l">
                {' '}
                You can only add up to 3 institutions.
              </Text>
            </Alert>
          )}
        </Stack>
      )}
      <FormElements
        id="previous_experience"
        type="rich-text"
        withToolbar
        label="Previous Experience"
        maxHeight={rem(350)}
        {...form.getInputProps('previous_experience')}
      />
      {mode === 'create' && (
        <Flex justify="end">
          <Group>
            <Button
              component={Link}
              to="/complete-profile/personal-information"
              variant="outline"
            >
              Back
            </Button>
            <Button
              fw={500}
              rightSection={<IconArrowNarrowRight size={24} />}
              type="submit"
              onClick={() => {
                previousExperience.mutate({
                  previous_experience: form.getValues().previous_experience,
                });
              }}
            >
              Continue
            </Button>
          </Group>
        </Flex>
      )}
    </>
  );
}

const commonFormOptions: Omit<
  IWithFormOptions<
    ProfessionalInformation & { extra_fields?: Record<string, unknown> }
  >,
  'postSubmissionOptions'
> = {
  url: '/profiles/institutions',
  name: 'professionalInformationForm',
  mode: 'controlled',
  initialValues: deepCopy(intialUserFormState.professionalInformation),
  onValuesChange(values, _previous, dispatch) {
    dispatch(setProfesssionalInformation(values));
  },
  validateInputOnBlur: true,
  validationSchema: professionalInformationSchema,
  submitButton: {
    custom: true,
  },
  async transformData(data) {
    const body = await professionalInformationFormValueConverter(data);
    return body;
  },
};

const ProfessionalInformationForm = withForm<ProfessionalInformation>({
  ...commonFormOptions,
  postSubmissionOptions: {
    onSuccess(_, { navigate }) {
      queryClient.invalidateQueries({
        queryKey: userProfileQueryOption().queryKey,
      });
      navigate('/complete-profile/education-and-expertise');
    },
  },
})({ Component: ProfessionalInformationFields });

export const ProfessionalInformationEditForm =
  withForm<ProfessionalInformation>({
    formMode: 'edit',
    ...commonFormOptions,
    postSubmissionOptions: {
      onSuccess(_, { navigate }) {
        queryClient.invalidateQueries({
          queryKey: userProfileQueryOption().queryKey,
        });
        navigate(AUTH_USER_PROFILE);
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'Your profile has been successfully updated',
        });
      },
    },
  })({ Component: ProfessionalInformationFields });

export default ProfessionalInformationForm;
