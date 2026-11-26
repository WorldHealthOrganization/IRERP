import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import {
  IAboutYourResearch,
  IProtocolForm,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import useTranslation from '@hooks/useTranslation';
import {
  AppShell,
  Button,
  Flex,
  HoverCard,
  Progress,
  Text,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconArrowNarrowRight } from '@tabler/icons-react';
import { getRouteSteps } from '@utils/protocol.utils';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import protocolFormContext from '../contexts/protocolFormContext';
import useProtocolSubmitter from '../hooks/useProtocolSubmitter';
import { formNavigator } from '../utils/protocolFormFooter.utils';

const { useProtocolFormContext } = protocolFormContext;
export default function ProtocolFormFooter() {
  const navigate = useNavigate();
  const location = useLocation();
  const { step, type } = useParams<ProtocolFormParams>();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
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
    [],
  );

  useAuthLayout((options) => {
    if (options.footer) options.footer.height = 100;
  });

  const progress: number = step
    ? steps.indexOf(step as never) * (100 / steps.length)
    : 0;

  const isLastStep =
    step === PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY;
  const lastStepFormSubmitCondition = isLastStep
    ? form?.getValues().routing?.confirm_ethical_compliance
    : true;

  return (
    <AppShell.Footer>
      <Progress value={progress} radius={0} size={'sm'} />
      <Flex h="100%" w="100%" align="center" justify="space-between" px="md">
        <Button
          variant="default"
          size="sm"
          fw={500}
          onClick={() =>
            formNavigator(step, steps as PROTOCOL_FORM_ROUTE_STEPS[], {
              navigate,
              location,
            })
          }
        >
          Back
        </Button>
        <HoverCard
          width={250}
          shadow="md"
          withArrow
          disabled={lastStepFormSubmitCondition || !isLastStep}
        >
          <HoverCard.Target>
            <Button
              type="button"
              fw={500}
              disabled={form.submitting}
              variant={!lastStepFormSubmitCondition ? 'light' : 'filled'}
              color={!lastStepFormSubmitCondition ? 'gray' : undefined}
              className={
                lastStepFormSubmitCondition
                  ? 'cursor-pointer'
                  : 'cursor-not-allowed'
              }
              rightSection={<IconArrowNarrowRight size={24} />}
              onClick={() => {
                if (!step || !lastStepFormSubmitCondition) return;
                formSubmitter(step)
                  .then((d) => {
                    form.setSubmitting(false);
                    formNavigator(step, steps as PROTOCOL_FORM_ROUTE_STEPS[], {
                      ...(step ===
                        PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH && {
                        id: (d?.data as IAboutYourResearch)?.id as ID,
                      }),
                      navigate,
                      location,
                      direction: 'forward',
                    });
                  })
                  .catch((err: Error) => {
                    form.setSubmitting(false);
                    if (import.meta.env.DEV) {
                      console.error(err);
                    }
                    notifications.show({
                      title: 'Submission Failed',
                      message: err?.message,
                      color: 'red',
                    });
                  });
              }}
            >
              Save & Continue
            </Button>
          </HoverCard.Target>
          <HoverCard.Dropdown>
            <Text fz="caption_m" fw={500} c="dimmed">
              {t('protocols.steps.protocolRoutingSummary.hoverCardContent')}
            </Text>
          </HoverCard.Dropdown>
        </HoverCard>
      </Flex>
    </AppShell.Footer>
  );
}
