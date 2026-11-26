import { setUserFormLoading } from '@/redux/slices/userform.slice';
import Translation from '@components/Translation';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { useUserQuery } from '@hooks/useUserQuery';
import { Grid, Stack, Stepper, Text, useMantineTheme } from '@mantine/core';
import { FunctionComponent, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import BankDetailsForm from './bankDetails';
import EducationAndExpertiseForm from './educationAndExpertise';
import PersonalInformationForm from './personalInformation';
import ProfessionalInformationForm from './professionalInformation';
import { initializeCompleteProfileForm } from './utils/completeProfileFormHandler';

enum COMPLETE_PROFILE_STEPS {
  'personal-information' = 0,
  'professional-information',
  'education-and-expertise',
  'bank-details',
}

const STEPS_COMPONENT: Record<
  string,
  FunctionComponent<Record<string, unknown>>
> = {
  'personal-information': PersonalInformationForm,
  'professional-information': ProfessionalInformationForm,
  'education-and-expertise': EducationAndExpertiseForm,
  'bank-details': BankDetailsForm,
};

export default function CompleteProfile() {
  const { step } = useParams();
  const userData = useUserQuery();
  const dispatch = useDispatch();
  const activeStep = useMemo(
    () => COMPLETE_PROFILE_STEPS[step as keyof typeof COMPLETE_PROFILE_STEPS],
    [step],
  );
  const StepComponent: FunctionComponent<Record<string, unknown>> = useMemo(
    () => STEPS_COMPONENT[step as keyof typeof STEPS_COMPONENT],
    [step],
  );
  const { setFooterRightContent } = usePreAuthLayout();

  const isLoading = userData?.isLoading;
  const data = userData?.data?.data;
  useEffect(() => {
    if (!isLoading) {
      if (data) {
        initializeCompleteProfileForm({ data, dispatch });
      } else {
        dispatch(setUserFormLoading(false));
      }
    }
  }, [isLoading, data, dispatch]);

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              component={Link}
              td="underline"
              fz="caption_l"
              to="/cms/terms_and_conditions"
            />
          ),
          Link2: (
            <Text
              component={Link}
              fz="caption_l"
              td="underline"
              to="/cms/privacy_policy"
            />
          ),
        }}
      />,
    );
  }, [setFooterRightContent]);
  const theme = useMantineTheme();
  return (
    <Stack>
      <Grid>
        <Grid.Col span={5}>
          {activeStep === 0 && (
            <Stack gap={0} mb="xl">
              <Text fz="body_l" fw={500}>
                <Translation tkey="completeProfile.title" />
              </Text>
              <Text c="dimmed" fz="caption_l">
                <Translation tkey="completeProfile.description" />
              </Text>
            </Stack>
          )}
          <Stepper active={activeStep}>
            <Stepper.Step
              label={
                <Text
                  fz="caption_l"
                  fw={500}
                  c={
                    activeStep === 0
                      ? theme.colors.dark[6] // Active
                      : activeStep > 0
                        ? theme.colors.dark[6] // Completed
                        : theme.colors.gray[6] // Inactive
                  }
                >
                  <Translation tkey="completeProfile.steps.personalInfo.title" />
                </Text>
              }
            />
            <Stepper.Step
              label={
                <Text
                  fw={500}
                  fz="caption_l"
                  c={
                    activeStep === 1
                      ? theme.colors.dark[6]
                      : activeStep > 1
                        ? theme.colors.dark[6]
                        : theme.colors.gray[6]
                  }
                >
                  <Translation tkey="completeProfile.steps.professionalInfo.title" />
                </Text>
              }
            />
            <Stepper.Step
              label={
                <Text
                  fz="caption_l"
                  fw={500}
                  c={
                    activeStep === 2
                      ? theme.colors.dark[6]
                      : activeStep > 2
                        ? theme.colors.dark[6]
                        : theme.colors.gray[6]
                  }
                >
                  <Translation tkey="completeProfile.steps.educationAndExpertise.title" />
                </Text>
              }
            />
            <Stepper.Step
              label={
                <Text
                  fz="caption_l"
                  fw={500}
                  c={
                    activeStep === 3
                      ? theme.colors.dark[6]
                      : activeStep > 3
                        ? theme.colors.dark[6]
                        : theme.colors.gray[6]
                  }
                >
                  <Translation tkey="completeProfile.steps.bankDetails.title" />
                </Text>
              }
            />
          </Stepper>
        </Grid.Col>
        <Grid.Col span={7}>
          <StepComponent />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
