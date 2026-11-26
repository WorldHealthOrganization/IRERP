import { IResponseError } from '@/interface/api.interface';
import { setEducationAndExpertise } from '@/redux/slices/userform.slice';
import { RootState } from '@/redux/store';
import { COMPLETE_PROFILE_ROUTE } from '@/route-names';
import { TFile } from '@/validations/misc.validation';
import {
  EducationAndExpertise,
  educationAndExpertiseSchema,
} from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import { userProfileQueryOption } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  Alert,
  Button,
  Divider,
  Fieldset,
  Flex,
  Grid,
  Group,
  List,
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
  IconPlus,
} from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import { createRoutePath } from '@utils/route.utils';
import { isEditorContentEmpty } from '@utils/checkEditorContentEmpty.utils';
import { clearObject, deepCopy } from '@utils/objectUtils';
import toastError from '@utils/toastError';
import type { UploadResponse } from '@utils/uploadFile';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import TechnicalExpertiseFields from './components/TechnicalExpertiseFields';
import EditProfileHeader from './editProfileHeader';
import EducationInstitutionFields from './educationInstitutionFields';
import LanguageFields from './languageFields';
import TraniningsAndCertificatesFields from './trainingsAndCertificatesFields';

function EducationAndExpertiseFields({
  mode,
  form,
}: PropsWithForm<EducationAndExpertise>) {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const { educationAndExpertise: data, loading: isUserFormLoading } =
    useSelector((state: RootState) => state.userForm);

  useEffect(() => {
    if (form.isTouched('technical_expertise')) {
      form.validateField('technical_expertise');
    }
  }, [form.values.technical_expertise, form.isTouched('technical_expertise')]);

  useEffect(() => {
    if (mode === 'edit' && !isUserFormLoading) {
      form.setValues(deepCopy(data));
      form.resetDirty(deepCopy(data));
    }
  }, [isUserFormLoading]);

  function addInstituteFields() {
    form.insertListItem('educational_institutions', {
      institution: '',
      official_institution_name: '',
      highest_degree: '',
      program_name: '',
      country: '',
      files: [],
    } as EducationAndExpertise['educational_institutions'][0]);
  }
  const removeInstituteFields = (index: number) => {
    if (form.getValues().educational_institutions.length > 1) {
      form.removeListItem('educational_institutions', index);
    }
  };

  function addTrainingFields() {
    form.insertListItem('trainings', {
      training_certificate: '',
      files: null,
    } as EducationAndExpertise['trainings'][0]);
  }
  const removeTrainingFields = (index: number) => {
    form.removeListItem('trainings', index);
  };

  function addLanguageFields() {
    form.insertListItem('languages', {
      language: '',
      proficiency: '',
    } as EducationAndExpertise['languages'][0]);
  }
  const removeLanguageFields = (index: number) => {
    form.removeListItem('languages', index);
  };

  return (
    <>
      {mode === 'edit' && <EditProfileHeader />}
      <Stack gap={2}>
        <Title order={5}>
          <Translation tkey="completeProfile.steps.educationAndExpertise.title" />
        </Title>
        <Text fz="body_s" c={'dimmed'}>
          <Translation tkey="completeProfile.steps.educationAndExpertise.description" />
        </Text>
      </Stack>
      <Divider my="sm" />
      {form.getValues().educational_institutions.map((_institute, index) => (
        <EducationInstitutionFields
          mode={mode}
          key={index}
          form={form}
          index={index}
          isRemovable={index > 0}
          removeInstituteFields={removeInstituteFields}
        />
      ))}
      <Flex justify={'start'}>
        <Button
          variant="default"
          fz="caption_l"
          fw="500"
          leftSection={<IconPlus size={18} />}
          onClick={addInstituteFields}
          disabled={form.getValues().educational_institutions.length >= 2}
        >
          <Translation tkey="completeProfile.steps.educationAndExpertise.buttonLabel.add_education" />
        </Button>
      </Flex>
      <Divider my="sm" />
      <TechnicalExpertiseFields form={form} />
      <Divider my="sm" />
      <Fieldset>
        <legend>
          <Text fw={500} fz="body_m" mb={rem(8)}>
            Training & Certificates
            <span
              style={{
                color: 'gray',
                fontSize: theme.fontSizes.caption_l,
                fontWeight: 'normal',
              }}
            >
              {' '}
              (optional)
            </span>
          </Text>
        </legend>
        <Alert
          mb="md"
          color="blue.3"
          title={<Translation tkey="Note" />}
          icon={<IconAlertCircleFilled color="var(--mantine-color-blue-6)" />}
          styles={{
            title: { color: 'black', fontSize: theme.fontSizes.body_s },
          }}
        >
          <List fz="caption_l" c="dimmed" listStyleType="disc" withPadding>
            <List.Item>
              <Text fz="caption_l" c="dimmed" me="md">
                Research Ethics Training is mandatory for PIs, Co-PIs, and
                ReviewText
              </Text>
            </List.Item>
            <List.Item>
              <Text fz="caption_l" c="dimmed" me="md">
                ERB Chairs must have training in research methods, research
                ethics, and GCP/GCLP, along with prior experience as an IRC or
                ERB member or chair.
              </Text>
            </List.Item>
          </List>
        </Alert>

        {form.getValues().trainings.map((_training, index) => (
          <TraniningsAndCertificatesFields
            mode={mode}
            key={index}
            form={form}
            index={index}
            removeTrainingFields={removeTrainingFields}
          />
        ))}
        <Flex justify="start">
          <Button
            variant="default"
            fz="caption_l"
            fw="500"
            leftSection={<IconPlus size={18} />}
            onClick={addTrainingFields}
          >
            <Translation tkey="completeProfile.steps.educationAndExpertise.buttonLabel.addTraining" />
          </Button>
        </Flex>
      </Fieldset>
      <Divider my="sm" />
      <Fieldset>
        <legend>
          <Text fz="body_m" fw={500} mb={rem(8)}>
            Languages & Proficiencies
            <span
              style={{
                color: 'gray',
                fontSize: theme.fontSizes.caption_l,
                fontWeight: 'normal',
              }}
            >
              {' '}
              (optional)
            </span>
          </Text>
        </legend>
        {form.getValues().languages.map((_language, index) => (
          <LanguageFields
            mode={mode}
            key={index}
            form={form}
            index={index}
            removeLanguageFields={removeLanguageFields}
          />
        ))}
        <Flex justify={'start'}>
          <Button
            variant="default"
            fz="caption_l"
            fw="500"
            leftSection={<IconPlus size={18} />}
            onClick={addLanguageFields}
          >
            <Translation tkey="completeProfile.steps.educationAndExpertise.buttonLabel.addLanguage" />
          </Button>
        </Flex>
      </Fieldset>
      <Divider my="sm" />
      <Fieldset>
        <legend>
          <Text fz="body_m" fw={500} mb={rem(8)}>
            Publications
            <span
              style={{
                color: 'gray',
                fontSize: theme.fontSizes.caption_l,
                fontWeight: 'normal',
              }}
            >
              {' '}
              (optional)
            </span>
          </Text>
        </legend>

        {/* {form.getValues().publications.map((_publication, index) => (
          <Grid
            key={index}
            mb="md"
            align="center"
            p="sm"
            style={(theme) => ({
              borderRadius: theme.radius.xl,
            })}
          >
            <Grid.Col span={12}>
              <FormElements
                id={`publications.${index}.title`}
                type="textarea"
                resize="vertical"
                placeholder="Type publication name..."
                {...form.getInputProps(`publications.${index}.title`)}
              />
            </Grid.Col>
          </Grid>
        ))} */}
        <Grid.Col span={12}>
          {/* <FormElements
            id="publications"
            type="textarea"
            resize="vertical"
            placeholder="Type publication name..."
            {...form.getInputProps('publications')}
          /> */}
          <FormElements<'rich-text'>
            id="publications"
            type="rich-text"
            label=""
            data-testid="publications-rich-text"
            placeholder="Type publication name..."
            maxHeight={rem(350)}
            minHeight={100}
            {...form.getInputProps('publications')}
          />
        </Grid.Col>
      </Fieldset>
      <FormElements
        type="text"
        id="orcid"
        label={
          <Text fz="caption_l" fw={500}>
            <Translation tkey="completeProfile.steps.educationAndExpertise.orcid" />
            <span
              style={{
                color: 'gray',
                fontSize: theme.fontSizes.caption_l,
                fontWeight: 'normal',
              }}
            >
              {' '}
              (optional)
            </span>
          </Text>
        }
        placeholder={t(
          'completeProfile.steps.educationAndExpertise.orcidPlaceholder',
        )}
        {...form.getInputProps('orcid')}
      />
      <Divider my="sm" />
      <FormElements
        type="switch"
        id="will_external_reviewer"
        label={
          <Translation tkey="completeProfile.steps.educationAndExpertise.externalReviewer" />
        }
        checked={form.getValues().will_external_reviewer}
        {...form.getInputProps('will_external_reviewer', {
          type: 'checkbox',
        })}
      />
      {form.getValues().will_external_reviewer && (
        <Alert
          color="orange.5"
          title={<Translation tkey="warning" />}
          fz="body_s"
          icon={<IconAlertCircleFilled color="var(--mantine-color-orange-5)" />}
        >
          <Text c="dimmed" fz="caption_l">
            <Translation tkey="completeProfile.steps.educationAndExpertise.externaLReviewerWarning" />
          </Text>
        </Alert>
      )}
      {mode === 'create' && (
        <Flex justify="end">
          <Group>
            <Button
              variant="outline"
              component={Link}
              to="/complete-profile/professional-information"
            >
              <Translation tkey="completeProfile.steps.educationAndExpertise.buttonLabel.back" />
            </Button>
            <Button
              type="submit"
              fw={500}
              rightSection={<IconArrowNarrowRight size={24} />}
            >
              <Translation tkey="completeProfile.steps.educationAndExpertise.buttonLabel.continue" />
            </Button>
          </Group>
        </Flex>
      )}
    </>
  );
}

const EducationAndExpertiseForm = withForm<EducationAndExpertise>({
  url: '',
  mode: 'controlled',
  initialValues: {
    educational_institutions: [
      {
        institution: '',
        highest_degree: '',
        program_name: '',
        country: '',
        files: [],
      },
    ],
    trainings: [],
    languages: [],
    publications: '',
    will_external_reviewer: false,
    technical_expertise: [],
    technical_expertise_other: '',
  },
  validationSchema: educationAndExpertiseSchema,
  submitButton: {
    custom: true,
  },
  customSubmitHandler: async (data, { navigate }) => {
    try {
      const body = { ...data };
      await cax().post(
        `/profiles/education/`,
        data.educational_institutions?.map((institution) => ({
          ...institution,
          files: [
            Array.isArray(institution?.files)
              ? institution?.files?.map((f) => (f as UploadResponse)?.id)
              : institution?.files?.id,
          ].flat(),
        })),
      );
      await cax().post(
        `/profiles/training-certificates/`,
        isNotEmptyArray(data?.trainings)
          ? data?.trainings?.map((training) => ({
              training_certificate: training?.training_certificate,
              files: (training?.files as TFile)?.id
                ? [(training?.files as TFile)?.id]
                : [],
            }))
          : [],
      );
      if (data.languages && data.languages.length > 0) {
        await cax().post(`/profiles/language/`, data.languages);
      }
      const {
        educational_institutions,

        trainings,

        languages,
        ...restBody
      } = body;
      await cax().post('/profiles/info/', {
        ...restBody,
        publications: restBody?.publications || '',
      });
      queryClient.invalidateQueries({
        queryKey: userProfileQueryOption().queryKey,
      });
      navigate(
        createRoutePath({ step: 'bank-details' }, COMPLETE_PROFILE_ROUTE),
      );
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  },
})({ Component: EducationAndExpertiseFields });

export const EducationAndExpertiseEditForm = withForm<EducationAndExpertise>({
  formMode: 'edit',
  url: '/profiles/info',
  mode: 'controlled',
  initialValues: {
    educational_institutions: [
      {
        institution: '',
        highest_degree: '',
        program_name: '',
        country: '',
        files: [],
      },
    ],
    trainings: [],
    languages: [],
    publications: '',
    will_external_reviewer: false,
    technical_expertise: [],
    technical_expertise_other: '',
    orcid: '',
  },
  validationSchema: educationAndExpertiseSchema,
  onValuesChange(values, _previous, dispatch) {
    dispatch(setEducationAndExpertise(values));
  },

  submitButton: {
    custom: true,
  },

  customSubmitHandler: async (data, { navigate }) => {
    try {
      const body = { ...data };
      await cax().post(
        `/profiles/education/`,
        data.educational_institutions?.map((institution) => {
          const inst = {
            ...institution,
            files:
              (Array.isArray(institution?.files) &&
                institution?.files?.length > 0) ||
              institution?.files
                ? [
                    Array.isArray(institution?.files)
                      ? institution?.files?.map(
                          (f) => (f as UploadResponse)?.id,
                        )
                      : institution?.files?.id,
                  ].flat()
                : null,
          };
          return clearObject(inst);
        }),
      );
      await cax().post(
        `/profiles/training-certificates/`,
        isNotEmptyArray(data?.trainings)
          ? data?.trainings?.map((training) => ({
              training_certificate: training.training_certificate,
              files: (training?.files as TFile)?.id
                ? [(training?.files as TFile)?.id]
                : [],
            }))
          : [],
      );

      if (Array.isArray(data.languages)) {
        await cax().post(`/profiles/language/`, data.languages);
      }
      const {
        educational_institutions,

        trainings,

        languages,
        ...restBody
      } = body;

      await cax().post('/profiles/info/', {
        ...restBody,
        publications: isEditorContentEmpty(restBody?.publications as string)
          ? null
          : restBody?.publications,
      });

      queryClient.invalidateQueries({
        queryKey: userProfileQueryOption().queryKey,
      });
      navigate('/auth/user/profile');
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Your profile has been successfully updated',
      });
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  },
})({ Component: EducationAndExpertiseFields });

export default EducationAndExpertiseForm;
