import { RootState } from '@/redux/store';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE } from '@/route-names';
import { type TFollowUps } from '@/validations/followup.validation';
import FormElements, { type TFormElements } from '@components/Form/Elements';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import { ircQueryOption } from '@hooks/useIrc';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Box,
  BoxProps,
  Button,
  Card,
  Flex,
  Group,
  MantineTheme,
  Stack,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import { useForm, UseFormReturnType } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import {
  followUpQueryOption,
  useFollowUp,
} from '@pages/auth/ircReview/hooks/useFollowUps';
import {
  IconCircleCheck,
  IconFlag,
  IconInfoCircle,
  IconNotes,
} from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import toastError from '@utils/toastError';
import React, { Fragment, memo, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { CSSProperties } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { formSubmitter, ircFormRoutes } from '../utils/utils';

export type ElementProps = Partial<TFormElements> & {
  hasMarkAsFixed?: boolean;
};

// Styles API value accepted by every Mantine input: an object or a function.
type ElementStyles =
  | Record<string, CSSProperties>
  | ((
      theme: MantineTheme,
      props: unknown,
      ctx: unknown,
    ) => Record<string, CSSProperties>);

export interface EditFieldWrapperProps extends Partial<
  Omit<TFormElements, 'children' | 'form' | 'styles'>
> {
  styles?: ElementStyles;
  children: (
    props: ElementProps,
    disabled?: boolean,
    status?: 'pending' | 'fixed' | 'resolved',
  ) => React.ReactElement;
  sectionName?: string;
  sectionLabel?: React.ReactNode;
  isSection?: boolean;
  wrapperProps?: BoxProps;
  form?: UseFormReturnType<Record<string, unknown>>;
}

function MarkFixModal({
  id,
  ircFeedback,
  status,
  title,
  fieldGroup,
}: {
  id: ID;
  ircFeedback?: string;
  status: 'pending' | 'fixed';
  title: string;
  fieldGroup: ircFormRoutes;
}) {
  const navigate = useNavigate();
  const params = useParams();
  const dispatch = useDispatch();
  const [isSubmitting, setSubmitting] = useState(false);

  const ircFormData = useSelector((state: RootState) => state.ircForm);
  const ircLoading = useSelector((state: RootState) => state.irc.loading);
  const ircId = useSelector(
    (state: RootState) =>
      state.irc.pendingApprovalIrc && state.irc.pendingApprovalIrc.id,
  );
  const form = useForm({
    initialValues: {
      irc_feedback: ircFeedback || '',
    },
    validate: zodResolver(
      z.object({
        irc_feedback: z.string().optional(),
      }),
    ),
  });

  const markFixed = useFetch<'post', { irc_feedback: string }>(
    `/irc/followups/${id}/mark-as-fixed`,
    'post',
    {
      async onSuccess() {
        await queryClient.refetchQueries(followUpQueryOption(id));
        await queryClient.refetchQueries(ircQueryOption(ircId as ID));
        modals.close('mark-as-fixed');
        const path = createRoutePath(
          {
            id: String(ircId),
            type: 'summary',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        );
        navigate(path);
      },
    },
  );
  const unMarkFixed = useFetch<'post', unknown>(
    `/irc/followups/${id}/unmark-fixed`,
    'post',
    {
      async onSuccess() {
        await queryClient.refetchQueries(followUpQueryOption(id));
        modals.close('mark-as-fixed');
      },
    },
  );
  const ircformRouteAndReduxStoreMap = {
    [ircFormRoutes.IRC_PROFILE]: 'ircProfileForm',
    [ircFormRoutes.IRC_DETAILS]: 'ircDetailsForm',
    [ircFormRoutes.IRC_RESEARCH_PROFILE]: 'ircResearchProfileForm',
    [ircFormRoutes.IRC_MEMBERSHIP]: 'ircOrganogram',
    [ircFormRoutes.IRC_SUPPORTING_DOCUMENTS]: 'ircSupportingDocumentsForm',
  };

  async function handleMarkFixed() {
    try {
      setSubmitting(true);
      const result = form.validate();
      if (result.hasErrors) {
        modals.close('mark-as-fixed');
        return;
      }
      formSubmitter({
        page: fieldGroup as ircFormRoutes,
        // @ts-expect-error fix later
        data: ircFormData?.[ircformRouteAndReduxStoreMap[fieldGroup]],
        options: {
          navigate,
          params,
          dispatch,
        },
      }).then(() => {
        markFixed.mutate({ irc_feedback: form.values.irc_feedback });
      });
    } catch (error) {
      modals.close('mark-as-fixed');
      toastError({
        error:
          (error instanceof Error && error?.message) ||
          'Failed to update IRC Profile',
      });
    }
  }

  async function handleUnMarkFixed() {
    unMarkFixed.mutate({});
  }

  return (
    <Stack>
      <Card bg="gray.0">
        <Group c="orange.10" gap={0}>
          <ThemeIcon variant="transparent" c="orange.10">
            <IconNotes size={16} />
          </ThemeIcon>
          <Text fz="caption_l">{title || 'Mark this field as fixed'}</Text>
        </Group>
        <FormElements
          type="textarea"
          label={
            <Group gap="xs">
              <Text fz="caption_l" fw={500}>
                Additional Notes
              </Text>
              <Text fz="caption_m" c="dimmed" fw={500}>
                (optional)
              </Text>
            </Group>
          }
          {...form.getInputProps('irc_feedback')}
        />
      </Card>
      <Flex justify={status !== 'fixed' ? 'flex-end' : 'space-between'}>
        {status === 'fixed' && (
          <Button
            disabled={status !== 'fixed' || unMarkFixed.isPending || ircLoading}
            loading={unMarkFixed.isPending || ircLoading}
            c="yellow.8"
            fw={500}
            fz="caption_l"
            variant="light"
            bg="transparent"
            p={0}
            onClick={handleUnMarkFixed}
          >
            Unmark
          </Button>
        )}
        <Group>
          <Button
            variant="default"
            size="sm"
            fs={'caption_l'}
            fw={500}
            onClick={() => modals.close('mark-as-fixed')}
          >
            Cancel
          </Button>
          <Button
            size="md"
            onClick={handleMarkFixed}
            disabled={isSubmitting || ircLoading}
            loading={isSubmitting || ircLoading}
          >
            {status === 'fixed' ? 'Update' : 'Mark as fixed'}
          </Button>
        </Group>
      </Flex>
    </Stack>
  );
}

function MarkAsFixedButton({
  form,
  status,
  id,
  fields,
  irc_feedback,
}: Partial<TFollowUps> & {
  form?: UseFormReturnType<Record<string, unknown>>;
}) {
  if (!id) return <Button disabled>Mark as Fixed</Button>;
  const fieldTitle = fields?.[0]?.field_title || '';
  const fieldGroup = fields?.[0]?.form_group || '';
  switch (status) {
    case 'pending':
      return (
        <Button
          size="sm"
          onClick={() => {
            const data = form?.validate();
            if (data && data.hasErrors) {
              toastError(data?.errors as Record<string, string>);
              return;
            }
            modals.open({
              modalId: 'mark-as-fixed',
              title: (
                <Stack gap={0}>
                  <Text fz="body_l" fw={500}>
                    Mark as fixed
                  </Text>
                  <Text fz="body_s" c="dimmed">
                    Provide any relevant details or instructions for the Super
                    Admin.
                  </Text>
                </Stack>
              ),
              children: (
                <MarkFixModal
                  id={id as ID}
                  status={status}
                  title={fieldTitle}
                  fieldGroup={fieldGroup as ircFormRoutes}
                />
              ),
              withCloseButton: false,
            });
          }}
        >
          Mark as fixed
        </Button>
      );
    case 'fixed':
      return (
        <Group>
          <Button
            bg="blue.1"
            c="blue.10"
            size="compact-xs"
            leftSection={<IconCircleCheck size={14} />}
          >
            Marked as Fixed
          </Button>
          <ActionIcon
            variant="outline"
            color="dimmed"
            radius="lg"
            c="dimmed"
            data-testid="feedback-icon-button"
            bg="white"
            onClick={() => {
              const data = form?.validate();
              if (data && data.hasErrors)
                toastError(data?.errors as Record<string, string>);
              modals.open({
                modalId: 'mark-as-fixed',
                title: (
                  <Stack gap={0}>
                    <Text fz="body_l" fw={500}>
                      Mark as fixed
                    </Text>
                    <Text fz="body_s" c="dimmed">
                      Provide any relevant details or instructions for the Super
                      Admin.
                    </Text>
                  </Stack>
                ),
                children: (
                  <MarkFixModal
                    title={fieldTitle}
                    id={id}
                    ircFeedback={irc_feedback}
                    status={status}
                    fieldGroup={fieldGroup as ircFormRoutes}
                  />
                ),
                withCloseButton: false,
              });
            }}
          >
            <IconNotes size={16} />
          </ActionIcon>
        </Group>
      );
    default:
      return <Button disabled>Mark as fixed</Button>;
  }
}

const EditFieldWrapper = ({
  children,
  label,
  id,
  sectionName,
  wrapperProps,
  form,
  sectionLabel,
  ...props
}: EditFieldWrapperProps) => {
  const { type } = useParams();
  const [searchParams] = useSearchParams();
  const theme = useMantineTheme();
  const hasFollowUp = searchParams.get('field') === id && type === 'edit';
  const hasSectionFollowUp =
    searchParams.get('field') === sectionName && type === 'edit';
  const followUpId = searchParams.get('followUpId');

  const followUpData = useFollowUp({ id: followUpId as ID });
  const followUp = followUpData?.data?.data?.data;

  const enabled = useMemo(
    () =>
      props?.disabled === undefined
        ? type === 'edit'
          ? (hasFollowUp || hasSectionFollowUp) &&
            followUpData?.data?.data?.data?.status === 'pending'
          : true
        : props?.disabled,
    [followUpData?.data, hasFollowUp, hasSectionFollowUp, type],
  );

  const Component = children(
    (hasFollowUp || hasSectionFollowUp
      ? {
          label: (
            <Group justify="space-between" w="100%">
              <Group gap="xs">
                {typeof label === 'string' ? (
                  <Translation tkey={label} />
                ) : label ? (
                  label
                ) : (
                  <div />
                )}
                <IconFlag size={16} color={theme.colors.gray[6]} />
              </Group>
              {followUpData?.data?.data?.data?.status && (
                <MarkAsFixedButton {...followUp} form={form} />
              )}
            </Group>
          ),
          styles(theme: MantineTheme, p: unknown, c: unknown) {
            const initialStyles = {
              label: { width: '100%' },
            };
            if (typeof props?.styles === 'function') {
              return {
                ...initialStyles,
                ...props?.styles(theme, p, c),
              };
            } else {
              return {
                ...initialStyles,
                ...props?.styles,
              };
            }
          },
          disabled: !['pending'].includes(
            followUpData?.data?.data?.data?.status as string,
          ),
          hasMarkAsFixed: true,
          ...props,
        }
      : {
          hasMarkAsFixed: false,
          label:
            typeof label === 'string' ? <Translation tkey={label} /> : label,
          disabled: type === 'edit',
          ...props,
        }) as ElementProps,
    enabled,
  );

  const message = followUp?.content;
  const WrapperComponent = useMemo(
    () => (hasFollowUp || hasSectionFollowUp ? Box : Fragment),
    [hasFollowUp, hasSectionFollowUp],
  );

  return (
    <WrapperComponent
      {...spreadOnCondition(hasFollowUp || hasSectionFollowUp, {
        bg:
          followUpData?.data?.data?.data?.status === 'fixed'
            ? 'blue.0'
            : 'orange.0',
        p: 'md',
        ...wrapperProps,
      })}
    >
      <>
        {hasSectionFollowUp && (
          <Flex
            justify={sectionLabel ? 'space-between' : 'flex-end'}
            align="center"
            mb="xs"
          >
            {sectionLabel}
            {followUp?.status && (
              <MarkAsFixedButton form={form} {...followUp} />
            )}
          </Flex>
        )}
        {Component}
        {(hasFollowUp || hasSectionFollowUp) && message && (
          <Alert
            variant="transparent"
            bd={0}
            p="xs"
            icon={<IconInfoCircle color={theme.colors.gray[6]} />}
            fz="caption_m"
            styles={(theme) => {
              return {
                message: {
                  color: theme.colors.gray[6],
                },
              };
            }}
          >
            {message}
          </Alert>
        )}
      </>
    </WrapperComponent>
  );
};
export { MarkAsFixedButton };
export default memo(EditFieldWrapper);
