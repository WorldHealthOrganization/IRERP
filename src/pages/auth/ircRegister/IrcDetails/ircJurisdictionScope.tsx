import { IRC } from '@/interface/irc.interface';
import {
  updateFollowUpError,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { TFollowUps } from '@/validations/followup.validation';
import {
  juridictionFieldsSchema,
  type IrcDetailsType,
} from '@/validations/irc.validation';
import { followupJuridictionScopeSchema } from '@/validations/ircFields.validation';
import { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import {
  Badge,
  Card,
  Center,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import {
  IconBuildings,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
} from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { ZodError } from 'zod';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';

interface IrcJurisdictionScopeProps extends PropsWithForm<IrcDetailsType> {
  existingIrcsOfThisInstitute: IRC[];
}
const IrcJurisdictionScope = ({
  form,
  existingIrcsOfThisInstitute,
}: IrcJurisdictionScopeProps) => {
  const { type } = useParams();
  const { t } = useTranslation();

  const theme = useMantineTheme();
  const dispatch = useDispatch();
  const [isIrcCardVisible, setIsIrcCardVisible] = useState(false);
  const followUpMode = type === 'edit' || type === 'renew';
  const followUps = useSelector((state: RootState) => state.followup);
  const jdScopeSectionFollowUp = followUps?.followUps?.find(
    (f: TFollowUps) => f.is_section && f.section === 'juridiction_scope',
  );
  const jdScopeFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'juridiction_scope',
  );
  const departmentNameFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'juridiction_department_name',
  );
  const departmentUrlFieldFollowUp = followUps.pendingFields?.find(
    (f) => f.field_name === 'juridiction_department_url',
  );
  const isDepartment: boolean = ['edit', 'renew'].includes(type as string)
    ? jdScopeFieldFollowUp?.updated_value?.juridiction_scope
      ? jdScopeFieldFollowUp?.updated_value?.juridiction_scope === 'department'
      : jdScopeFieldFollowUp?.form_value?.juridiction_scope === 'department'
    : form.getValues().juridiction_scope === 'department';

  const zodValidationInstance = new ZodError([
    {
      code: 'custom',
      path: ['juridiction_department_name'],
      message: `Department Name is Required`,
    },
  ]);

  function handleJuridictionScopeChange(value: string) {
    dispatch(
      updatePendingField({
        ...jdScopeFieldFollowUp,
        updated_value: {
          juridiction_scope: value,
        },
        form_value: {
          juridiction_scope: value,
        },
      }),
    );
    if (value === 'department') {
      dispatch(
        updateFollowUpError({
          id: jdScopeSectionFollowUp?.id,
          errors: {
            juridiction_department_name: JSON.stringify(zodValidationInstance),
          },
        }),
      );
    } else {
      dispatch(
        updatePendingField({
          ...departmentNameFieldFollowUp,
          form_value: {
            juridiction_department_name: null,
          },
          updated_value: {
            juridiction_department_name: null,
          },
          error: null,
        }),
      );
      dispatch(
        updatePendingField({
          ...departmentUrlFieldFollowUp,
          form_value: {
            juridiction_department_url: null,
          },
          updated_value: {
            juridiction_department_url: null,
          },
          error: null,
        }),
      );
      dispatch(
        updateFollowUpError({
          id: jdScopeSectionFollowUp?.id,
          errors: {
            juridiction_department_name: null,
          },
        }),
      );
    }
  }

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            span: { base: 12, sm: 9 },
            id: 'juridiction_scope',
            type: 'segmented',
            fullWidth: true,
            ...spreadOnCondition(['edit', 'renew'].includes(type as string), {
              onChange: (value: string) => {
                handleJuridictionScopeChange(value);
              },
              manualControl: true,
            }),

            data: [
              {
                value: 'department',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>
                      <Translation tkey="completeIrcRegister.steps.jurisdictionScope.specific_department.text" />
                    </Text>
                    {!followUpMode &&
                      form.getValues().juridiction_scope === 'department' && (
                        <IconCheck />
                      )}
                  </Center>
                ),
              },
              {
                value: 'institution',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>
                      <Translation tkey="completeIrcRegister.steps.jurisdictionScope.specific_department.subText" />
                    </Text>
                    {!followUpMode &&
                      form.getValues().juridiction_scope === 'institution' && (
                        <IconCheck />
                      )}
                  </Center>
                ),
              },
            ],
          },
          ...(spreadOnCondition(isDepartment, [
            {
              id: 'juridiction_department_name',
              span: 12,
              type: 'text',
              label: t(
                'completeIrcRegister.steps.jurisdictionScope.irc_departmentname.label',
              ),
              placeholder: t(
                'completeIrcRegister.steps.jurisdictionScope.irc_departmentname.placeholder',
              ),
              required: true,
              manualControl: true,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                form.setFieldValue(
                  'juridiction_department_name',
                  e.target.value,
                );
                form.clearFieldError('juridiction_department_name');
                const alreadyHaveIrcForThisDepartment =
                  existingIrcsOfThisInstitute.some(
                    (irc) =>
                      (e?.target?.value as string)?.trim().toLowerCase() ===
                      (irc?.juridiction_department_name as string)
                        ?.trim()
                        .toLowerCase(),
                  );
                if (alreadyHaveIrcForThisDepartment) {
                  form.setFieldError(
                    'juridiction_department_name',
                    'This department has already an IRC',
                  );
                }
              },
              validationSchema: followupJuridictionScopeSchema(isDepartment),
              error: form.errors.juridiction_department_name,
            },
            {
              id: 'juridiction_department_url',
              span: 12,
              type: 'text',
              label: (
                <Translation
                  tkey="completeIrcRegister.steps.jurisdictionScope.irc_departmenturl.label"
                  // @ts-expect-error ts(2769)
                  components={{
                    Text: <Text c="dimmed" component="span" size="caption_l" />,
                  }}
                />
              ),
              placeholder: t(
                'completeIrcRegister.steps.jurisdictionScope.irc_departmenturl.placeholder',
              ),
              validationSchema: juridictionFieldsSchema({
                juridictionScope: form.getValues().juridiction_scope,
              }).shape.juridiction_department_url,
            },
          ]) as []),
        ],
      },
    ],
    [form.getValues().juridiction_scope, form.errors, isDepartment, t],
  );

  return (
    <Stack gap={rem(0)} mb={rem(26)}>
      <Text fz="body_m" mb={rem(8)} fw={500}>
        <Translation tkey="completeIrcRegister.steps.jurisdictionScope.title" />
      </Text>
      <Paper bg="gray.0" radius={theme.radius.xl} p={rem(16)}>
        <FormGeneratorWithIrcEditWrapper
          form={form}
          fields={fieldSets}
          isSection
          sectionName="juridiction_scope"
        />
        {existingIrcsOfThisInstitute?.length > 0 && (
          <Group gap={4} mb={'4'}>
            <Text
              c={'blue'}
              size="sm"
              fw={500}
              className="underline"
              style={{
                cursor: 'pointer',
              }}
              onClick={() => setIsIrcCardVisible((prev) => !prev)}
            >
              Existing IRCs under this Institution
            </Text>
            <Badge
              variant="light"
              radius={'sm'}
              bg={'blue.2'}
              c={'blue'}
              px={6}
            >
              {existingIrcsOfThisInstitute?.length ?? '-'}
            </Badge>
            {isIrcCardVisible ? (
              <IconChevronDown
                size={16}
                stroke={2}
                color={'gray'}
                cursor={'pointer'}
                onClick={() => setIsIrcCardVisible((prev) => !prev)}
              />
            ) : (
              <IconChevronUp
                size={16}
                stroke={2}
                color={'gray'}
                cursor={'pointer'}
                onClick={() => setIsIrcCardVisible((prev) => !prev)}
              />
            )}
          </Group>
        )}

        {existingIrcsOfThisInstitute?.length > 0 && isIrcCardVisible && (
          <Card bg="gray.2" radius={'md'}>
            <Stack gap={'sm'}>
              {existingIrcsOfThisInstitute?.map((institution, index) => (
                <Group justify="space-between" key={index}>
                  <Group gap={'4'}>
                    <IconBuildings size={16} color="gray" />
                    <Text size="sm" c={'gray.7'} fw={500}>
                      {institution.name ?? '-'}
                    </Text>
                  </Group>
                  <Badge variant="light" c={'gray.7'} fw={600}>
                    {institution.juridiction_department_name ?? '-'}
                  </Badge>
                </Group>
              ))}
            </Stack>
          </Card>
        )}
      </Paper>
    </Stack>
  );
};

export default IrcJurisdictionScope;
