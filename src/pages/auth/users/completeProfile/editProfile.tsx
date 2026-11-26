import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { EDIT_PROFILE_ROUTE } from '@/route-names';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Container,
  Grid,
  ScrollAreaAutosize,
  Stack,
  Text,
} from '@mantine/core';
import { useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import ProfileForm, { ProfileFormProps } from './components/ProfileForm';
import { initializeCompleteProfileForm } from './utils/completeProfileFormHandler';

enum COMPLETE_PROFILE_STEPS {
  'personal-information' = 0,
  'professional-information',
  'education-and-expertise',
  'irc-membership',
  'bank-details',
}

export default function EditProfile() {
  const dispatch = useDispatch();
  const { step } = useParams();
  const { settings } = usePlatformSettings();
  const { setFooterRightContent } = usePreAuthLayout();
  const userData = useUserQuery();

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) appshellOption.navbar.width = 0;
  });

  const activeStep = useMemo(
    () => COMPLETE_PROFILE_STEPS[step as keyof typeof COMPLETE_PROFILE_STEPS],
    [step],
  );

  const loading = userData.isLoading;
  const data = userData?.data?.data;

  useEffect(() => {
    const init = async () => {
      if (data) {
        await initializeCompleteProfileForm({ data, dispatch });
      }
    };
    init();
  }, [data, dispatch, loading]);

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              component={Link}
              fz="caption_l"
              td="underline"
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

  return (
    <Container
      my="sm"
      p={{ base: 'xs', sm: 'xl' }}
      bg="white"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
        overflow: 'hidden',
      })}
      h={'calc(100vh - 132px)'}
    >
      <Grid h="100%">
        <Grid.Col span={5} display={{ base: 'none', xs: 'block' }}>
          <Stack gap="lg">
            <Text
              component={Link}
              to={EDIT_PROFILE_ROUTE.replace(
                ':step',
                COMPLETE_PROFILE_STEPS[0],
              )}
              fz="lg"
              td={activeStep === 0 ? 'underline' : 'none'}
              c={activeStep === 0 ? 'black' : 'dimmed'}
            >
              <Translation tkey="completeProfile.steps.personalInfo.title" />
            </Text>
            <Text
              component={Link}
              to={EDIT_PROFILE_ROUTE.replace(
                ':step',
                COMPLETE_PROFILE_STEPS[1],
              )}
              fz="lg"
              td={activeStep === 1 ? 'underline' : 'none'}
              c={activeStep === 1 ? 'black' : 'dimmed'}
            >
              <Translation tkey="completeProfile.steps.professionalInfo.title" />
            </Text>
            <Text
              component={Link}
              to={EDIT_PROFILE_ROUTE.replace(
                ':step',
                COMPLETE_PROFILE_STEPS[2],
              )}
              fz="lg"
              td={activeStep === 2 ? 'underline' : 'none'}
              c={activeStep === 2 ? 'black' : 'dimmed'}
            >
              <Translation tkey="completeProfile.steps.educationAndExpertise.title" />
            </Text>
            <Text
              component={Link}
              to={EDIT_PROFILE_ROUTE.replace(
                ':step',
                COMPLETE_PROFILE_STEPS[3],
              )}
              fz="lg"
              td={activeStep === 3 ? 'underline' : 'none'}
              c={activeStep === 3 ? 'black' : 'dimmed'}
            >
              {settings?.erc_name ?? 'IRC'} Membership
            </Text>
            <Text
              component={Link}
              to={EDIT_PROFILE_ROUTE.replace(
                ':step',
                COMPLETE_PROFILE_STEPS[4],
              )}
              fz="lg"
              td={activeStep === 4 ? 'underline' : 'none'}
              c={activeStep === 4 ? 'black' : 'dimmed'}
            >
              <Translation tkey="completeProfile.steps.bankDetails.title" />
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 7 }}>
          <ScrollAreaAutosize
            mah="calc(100vh - 156px)"
            scrollbars="y"
            offsetScrollbars="y"
          >
            {!loading && (
              <ProfileForm
                loading={loading}
                step={step as ProfileFormProps['step']}
                settings={settings}
              />
            )}
          </ScrollAreaAutosize>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
