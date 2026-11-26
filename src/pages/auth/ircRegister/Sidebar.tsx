import { RootState } from '@/redux/store';
import ApplicantDetailsSidebarComp from '@components/ApplicantDetailsSidebarComp';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  AppShell,
  ScrollArea,
  Stack,
  Stepper,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import FollowupItems from './FollowupItems';
import ReadinessScore from './ReadinessScore';
import RenewItems from './components/renewItems';
import {
  formSubmitter,
  ircFormRouteAndFormMap,
  ircFormRoutes,
  refetchIrcAndUpdateReduxStore,
} from './utils/utils';

enum COMPLETE_IRC_REGISTER {
  'institutional-profile' = 0,
  'irc-details',
  'research-profile',
  'irc-membership',
  'supporting-documents',
}

const IRCSidebar = () => {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { settings } = usePlatformSettings();
  const ircFormData = useSelector((state: RootState) => state.ircForm);
  const { myIrc } = useSelector((state: RootState) => state.irc);

  const activeStep =
    COMPLETE_IRC_REGISTER[params?.step as keyof typeof COMPLETE_IRC_REGISTER];
  const id = searchParams.get('id');

  return (
    <AppShell.Navbar p="xl" bg="gray.0">
      <ScrollArea.Autosize scrollbars="y">
        <Stack
          bg="white"
          p="md"
          gap={0}
          style={(theme) => ({
            borderRadius: theme.radius.xxl,
          })}
        >
          <Stepper
            active={activeStep}
            onStepClick={async (step) => {
              if (params?.type === 'system-flag') return;
              if (['renew', 'edit'].includes(params?.type as string)) {
                navigate(
                  `/irc/${params?.type}/${COMPLETE_IRC_REGISTER[step]}${id ? `?id=${id}` : ''}`,
                );
                return;
              }

              const isSuccess = await formSubmitter({
                page: params.step as ircFormRoutes,
                data: ircFormRouteAndFormMap({
                  ircFormData,
                  formStep: params?.step as ircFormRoutes,
                })?.data,
                options: {
                  navigate,
                  params,
                  dispatch,
                },
              });
              if (isSuccess) {
                await refetchIrcAndUpdateReduxStore({
                  ircId: myIrc?.id as ID,
                  dispatch: dispatch,
                });
                navigate(
                  `/irc/${params?.type}/${COMPLETE_IRC_REGISTER[step]}${id ? `?id=${id}` : ''}`,
                );
              }
            }}
          >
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
                  <Translation tkey="completeIrcRegisterProfile.steps.institutionalProfile.title" />
                </Text>
              }
            />
            <Stepper.Step
              label={
                <Text
                  fz="caption_l"
                  fw={500}
                  c={
                    activeStep === 1
                      ? theme.colors.dark[6]
                      : activeStep > 1
                        ? theme.colors.dark[6]
                        : theme.colors.gray[6]
                  }
                >
                  <Translation
                    tkey="completeIrcRegister.steps.ircDetails.title"
                    options={{
                      IRC: settings?.erc_name,
                    }}
                  />
                  {/* <Translation tkey="completeIrcRegisterProfile.steps.ircProfile.title" /> */}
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
                  <Translation tkey="completeIrcRegisterProfile.steps.researchProfile.title" />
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
                  <Translation tkey="completeIrcRegisterProfile.steps.membershipProfile.title" />
                </Text>
              }
            />
            <Stepper.Step
              label={
                <Text
                  fz="caption_l"
                  fw={500}
                  c={
                    activeStep === 4
                      ? theme.colors.dark[6]
                      : activeStep > 4
                        ? theme.colors.dark[6]
                        : theme.colors.gray[6]
                  }
                >
                  <Translation tkey="completeIrcRegisterProfile.steps.ircDocumentsProfile.title" />
                </Text>
              }
            />
          </Stepper>
          {params?.type === 'edit' ? (
            <FollowupItems />
          ) : params?.type === 'renew' ? (
            <>
              <RenewItems />
            </>
          ) : (
            !['update', 'system-flag'].includes(params?.type as string) && (
              <>
                <ReadinessScore />
                <ApplicantDetailsSidebarComp />
              </>
            )
          )}
        </Stack>
      </ScrollArea.Autosize>
    </AppShell.Navbar>
  );
};

export default memo(IRCSidebar);
