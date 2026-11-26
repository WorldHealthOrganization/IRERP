import { updateFollowUpError } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { TField } from '@/validations/followup.validation';
import { IrcDetailsType } from '@/validations/irc.validation';
import { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useTranslation from '@hooks/useTranslation';
import { Group, Paper, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ZodError } from 'zod';
import FormGeneratorWithIrcEditWrapper from '../../components/FormGeneratorWithIrcEditWrapper';

const ResearchScope = ({ form }: PropsWithForm<IrcDetailsType>) => {
  const { t } = useTranslation();

  const theme = useMantineTheme();
  const dispatch = useDispatch();
  const { settings } = usePlatformSettings();
  const followUp = useSelector((state: RootState) =>
    state.followup.followUps.find(
      (f) => f?.is_section && f?.section === 'research_scope',
    ),
  );

  // A hook: called once per field at the top level
  const useFieldFromState = (fieldName: string): TField =>
    useSelector(
      (state: RootState) =>
        state.followup.pendingFields?.find((f) => f.field_name === fieldName) ??
        (state.followup.alreadyFixedFields?.find(
          (f) => f.field_name === fieldName,
        ) as TField),
    );
  const followUpOfScopeIntervention = useFieldFromState('scope_intervention');
  const followUpOfScopeNonIntervention = useFieldFromState(
    'scope_non_intervention',
  );

  // let followUpOfScopeIntervention;

  // const pendingScopeIntervention = useSelector((state: RootState) =>
  //   state.followup.pendingFields?.find(
  //     (f) => f.field_name === 'scope_intervention',
  //   ),
  // );
  // if (pendingScopeIntervention) {
  //   followUpOfScopeIntervention = pendingScopeIntervention;
  // } else {
  //   followUpOfScopeIntervention = useSelector((state: RootState) =>
  //     state.followup.alreadyFixedFields?.find(
  //       (f) => f.field_name === 'scope_intervention',
  //     ),
  //   );
  // }

  // let followUpOfScopeNonIntervention;

  // const pendingScopeNonIntervention = useSelector((state: RootState) =>
  //   state.followup.pendingFields?.find(
  //     (f) => f?.field_name === 'scope_non_intervention',
  //   ),
  // );
  // if (pendingScopeNonIntervention) {
  //   followUpOfScopeNonIntervention = pendingScopeNonIntervention;
  // } else {
  //   followUpOfScopeNonIntervention = useSelector((state: RootState) =>
  //     state.followup.alreadyFixedFields?.find(
  //       (f) => f?.field_name === 'scope_non_intervention',
  //     ),
  //   );
  // }

  // const _scopeIntervention: boolean = followUpOfScopeIntervention
  //   ?.updated_value?.[followUpOfScopeIntervention?.field_name as string]
  //   ? !!followUpOfScopeIntervention?.updated_value?.[
  //       followUpOfScopeIntervention?.field_name as string
  //     ]
  //   : !!followUpOfScopeIntervention?.form_value?.[
  //       followUpOfScopeIntervention?.field_name as string
  //     ];

  // const _scopeNonIntervention: boolean = followUpOfScopeNonIntervention
  //   ?.updated_value?.[followUpOfScopeNonIntervention?.field_name as string]
  //   ? !!followUpOfScopeNonIntervention?.updated_value?.[
  //       followUpOfScopeNonIntervention?.field_name as string
  //     ]
  //   : !!followUpOfScopeNonIntervention?.form_value?.[
  //       followUpOfScopeNonIntervention?.field_name as string
  // ];
  const getBooleanFieldValue = (field: TField): boolean =>
    !!(
      field?.updated_value?.[field?.field_name as string] ??
      field?.form_value?.[field?.field_name as string]
    );

  const _scopeIntervention = getBooleanFieldValue(followUpOfScopeIntervention);
  const _scopeNonIntervention = getBooleanFieldValue(
    followUpOfScopeNonIntervention,
  );

  useEffect(() => {
    if (!_scopeIntervention && !_scopeNonIntervention) {
      const errorPayload = new ZodError([
        {
          code: 'custom',
          path: ['scope_intervention'],
          message: t('irc.validations.research_scope'),
        },
      ]);

      dispatch(
        updateFollowUpError({
          id: followUp?.id,
          errors: {
            scope_intervention: JSON.stringify(errorPayload),
          },
        }),
      );
    } else {
      dispatch(
        updateFollowUpError({
          id: followUp?.id,
          errors: {
            scope_intervention: null,
          },
        }),
      );
    }
  }, [_scopeIntervention, _scopeNonIntervention, followUp?.id, dispatch]);

  // const followUpValidationError =
  //   followUp?.errors?.['scope_intervention'] &&
  //   JSON.parse(followUp?.errors as unknown as string)?.['scope_intervention']
  //     ?.issues?.[0]?.message;
  const followUpValidationError = useMemo(() => {
    try {
      return followUp?.errors?.['scope_intervention']
        ? JSON.parse(
            followUp?.errors?.['scope_intervention'] as unknown as string,
          )?.issues?.[0]?.message
        : null;
    } catch {
      return null;
    }
  }, [followUp?.errors]);

  useEffect(() => {
    const { scope_intervention, scope_non_intervention } = form.getValues();
    if (scope_intervention || scope_non_intervention) {
      form.clearFieldError('research_scope');
    }
  }, [
    form.getValues().scope_intervention,
    form.getValues().scope_non_intervention,
  ]);
  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            span: 12,
            id: 'scope_non_intervention',
            type: 'checkbox',
            label: t('researchScope.research_non_invertion.label'),
            description: settings?.erc_name
              ? t('researchScope.research_non_invertion.description', {
                  IRC: settings?.erc_name,
                })
              : t('researchScope.research_non_invertion.description', {
                  IRC: 'IRC',
                }),
          },
          {
            span: 12,
            id: 'scope_intervention',
            type: 'checkbox',
            label: t('researchScope.research_invertion.label'),
            description: settings?.erc_name
              ? t('researchScope.research_invertion.description', {
                  IRC: settings?.erc_name,
                })
              : t('researchScope.research_invertion.description', {
                  IRC: 'IRC',
                }),
          },
        ],
      },
    ],
    [
      form.getValues().scope_non_intervention,
      form.getValues().scope_intervention,
      t,
    ],
  );

  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="research-scope">
      <Text fz="body_ms" fw={500} mb={rem(8)}>
        <Translation
          tkey="researchScope.title"
          options={{
            IRC: settings?.erc_name ? settings?.erc_name : 'IRC',
          }}
        />
      </Text>
      <Paper bg="gray.0" radius={theme.radius.xl} p={rem(16)}>
        <FormGeneratorWithIrcEditWrapper
          form={form}
          fields={fieldSets}
          isSection
          sectionName="research_scope"
        />
        {(form.errors.research_scope || !!followUpValidationError) && (
          <Group p={0} m={0}>
            <IconInfoCircle color="red" size={16} />
            <Text size="xs" c={'red'}>
              {followUpValidationError
                ? followUpValidationError
                : form.errors.research_scope}
            </Text>
          </Group>
        )}
      </Paper>
    </Stack>
  );
};

export default ResearchScope;
