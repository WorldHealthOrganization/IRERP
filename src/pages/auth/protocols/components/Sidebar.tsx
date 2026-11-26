import CommentIcon from '@/assets/components/CommentIcon';
import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_STEPS_TITLE,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
} from '@/constants/protocols';
import {
  IAboutYourResearch,
  IProtocolForm,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import ApplicantDetailsSidebarComp from '@components/ApplicantDetailsSidebarComp';
import { usePageTotalCommentCount } from '@hooks/comments/usePageTotalCommentCount';
import useTranslation from '@hooks/useTranslation';
import {
  AppShell,
  Group,
  rem,
  ScrollArea,
  Stack,
  Stepper,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { getRouteSteps } from '@utils/protocol.utils';
import { kebabToSnakeCase } from '@utils/stringUtils';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import protocolFormContext from '../contexts/protocolFormContext';
import useProtocolSubmitter from '../hooks/useProtocolSubmitter';
import { navigateFormBySidebar } from '../utils/protocolFormSidebar.utils';
import ProtocolFormsReadinessScore from './ReadinessScore';

const { useProtocolFormContext } = protocolFormContext;
const ProtocolSidebar = () => {
  const { type, step, id } = useParams<ProtocolFormParams>();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const navigate = useNavigate();
  const theme = useMantineTheme();
  const { t } = useTranslation();
  const { formSubmitter } = useProtocolSubmitter();

  const [steps] = useMemo(
    () =>
      getRouteSteps({
        options: {
          type: 'form',
          hasRoutingSummary: type === PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
        },
      }),
    [type],
  );

  const activeStep = steps.indexOf(step as never);

  useAuthLayout((options) => {
    if (options?.navbar?.width) {
      options.navbar.width = 350;
    }
  });
  const {
    commentCounts: totalCommentCount,
    commentsQuery: { isLoading: isCommentLoading },
  } = usePageTotalCommentCount(id as ID);

  return (
    <AppShell.Navbar p="xl" bg="gray.0">
      <ScrollArea.Autosize scrollbars="y" offsetScrollbars="y">
        <Stack
          bg="white"
          p="md"
          gap={0}
          style={(theme) => ({
            borderRadius: theme.radius.xxl,
          })}
        >
          <Stepper
            orientation="vertical"
            active={activeStep}
            onStepClick={(index) => {
              const currentPageIndex = steps.findIndex(
                (stepName) => stepName === step,
              );
              if (currentPageIndex < index) {
                formSubmitter(step as PROTOCOL_FORM_ROUTE_STEPS)
                  .then((d) => {
                    form.setSubmitting(false);

                    const protocolId =
                      step === PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH
                        ? ((d?.data as IAboutYourResearch)?.id as ID)
                        : (id as ID);

                    navigateFormBySidebar({
                      navigate,
                      protocolId: protocolId as string,
                      step: steps[index] as PROTOCOL_FORM_ROUTE_STEPS,
                      type: type as PROTOCOL_FORM_SUBMISSION_TYPE,
                    });
                  })
                  .catch((err: Error) => {
                    form.setSubmitting(false);
                    if (import.meta.env.DEV) {
                      console.error(err);
                    }
                    notifications.show({
                      title: 'Submission Failed!',
                      message: err?.message,
                      color: 'red',
                    });
                  });
              } else {
                navigateFormBySidebar({
                  navigate,
                  protocolId: id as string,
                  step: steps[index] as PROTOCOL_FORM_ROUTE_STEPS,
                  type: type as PROTOCOL_FORM_SUBMISSION_TYPE,
                });
              }
            }}
            styles={{
              step: {
                width: '100%',
              },
              stepBody: {
                width: '100%',
                flex: 1,
              },
              stepLabel: {
                width: '100%',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'nowrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
              },
            }}
          >
            {steps?.map((stepName, index) => {
              const stepKey = kebabToSnakeCase(
                stepName,
              ) as PROTOCOL_REVIEW_ROUTE_STEPS;
              return (
                <Stepper.Step
                  key={stepName}
                  label={
                    <>
                      <Text
                        fz="caption_l"
                        fw={500}
                        c={
                          activeStep === index
                            ? theme.colors.dark[6] // Active
                            : activeStep > index
                              ? theme.colors.dark[6] // Completed
                              : theme.colors.gray[6] // Inactive
                        }
                      >
                        {t(
                          PROTOCOL_FORM_STEPS_TITLE[
                            stepName as PROTOCOL_FORM_ROUTE_STEPS
                          ],
                        )}
                      </Text>
                      {!!totalCommentCount[stepKey] && !isCommentLoading && (
                        <Group
                          gap={rem(4)}
                          wrap="nowrap"
                          style={{ flexShrink: 0 }}
                        >
                          <CommentIcon
                            color="#f48e2f"
                            height={16}
                            strokeWidth={0.3}
                          />
                          <Text fz="sm" fw={400} c="orange.7">
                            {totalCommentCount[stepKey]}
                          </Text>
                        </Group>
                      )}
                    </>
                  }
                />
              );
            })}
          </Stepper>
          {!!id && <ProtocolFormsReadinessScore />}
          <ApplicantDetailsSidebarComp />
        </Stack>
      </ScrollArea.Autosize>
    </AppShell.Navbar>
  );
};

export default ProtocolSidebar;
