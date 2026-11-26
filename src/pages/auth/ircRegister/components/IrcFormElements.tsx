import {
  updateFollowUpError,
  updatePendingField,
} from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { TField } from '@/validations/followup.validation';
import FormElements, { type TFormElements } from '@components/Form/Elements';
import { FileInputProps } from '@components/Form/FileInput';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconCircleCheck, IconFlag, IconNotes } from '@tabler/icons-react';
import { isEveryNull, omit } from '@utils/objectUtils';
import { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { ZodSchema } from 'zod';
import MarkasFixedModal from './Markasfixed';
import { validateField } from './ircFormElement.utils';

function getKey(fieldId: string): string {
  let key = fieldId || '';
  if (key?.includes?.('.')) {
    key = fieldId?.split('.')[fieldId?.split('.')?.length - 1] || '';
  }
  return key;
}

export default function IrcFormElements({
  elementProps,
  section,
  isPseudoSection,
  validationSchema,
  isNestedField,
}: {
  elementProps: TFormElements & {
    manualControls?: {
      value?: (_: TField) => TFormElements['value'];
      onChange?: (_: TField, ...args: unknown[]) => void;
      onBlur?: (_: TField, ...args: unknown[]) => void;
      checked?: (_: TField) => boolean;
    };
    fixedFollowUpControl?: {
      value?: (_: TField) => TFormElements['value'];
      checked?: (_: TField) => boolean;
    };
  };
  validationSchema?: ZodSchema<unknown>;
  section?: string;
  isPseudoSection?: boolean;
  isNestedField?: boolean;
}) {
  const { type } = useParams();
  const followUpMode = type === 'edit' || type === 'renew';
  const dispatch = useDispatch();
  const { pendingFields, alreadyFixedFields, followUps } = useSelector(
    (state: RootState) => state.followup,
  );
  const irc = useSelector((state: RootState) => state.irc.myActiveIrc);
  const followUp = pendingFields.find((field) => {
    if (field?.is_section && field?.section !== section) return;
    const key = getKey(elementProps?.id as string);
    return isPseudoSection
      ? field?.field_name === section || field.field_name === key
      : field.field_name === key;
  });
  const sectionFollowUp = followUps?.find(
    (followUp) => followUp?.is_section && followUp?.section === section,
  );

  const isSection: boolean = Boolean(followUp?.is_section || isPseudoSection);

  const handleOpenMarkAsFixedModal = () => {
    if (!followUp) return;
    modals.open({
      modalId: 'mark-as-fixed',
      title: (
        <Stack gap={0}>
          <Text fz="body_l" fw={500}>
            Mark as fixed
          </Text>
          <Text fz="body_s" c="dimmed">
            Provide any relevant details or instructions for the Super Admin.
          </Text>
        </Stack>
      ),
      children: <MarkasFixedModal followUp={followUp} />,
      withCloseButton: false,
    });
  };

  const _handleFieldValidation = (updatedValue?: TField) => {
    if (!validationSchema) return;
    const value = updatedValue || followUp;
    const err = validateField(
      validationSchema,
      value?.updated_value?.[value?.field_name as string]
        ? value?.updated_value?.[value?.field_name as string]
        : value?.form_value?.[value?.field_name as string],
    );

    if (err) {
      dispatch(
        updatePendingField({
          ...value,
          error: JSON.stringify(err),
        }),
      );
      dispatch(
        updateFollowUpError({
          id: value?.follow_up,
          errors: {
            [value?.field_name as string]: JSON.stringify(err),
          },
        }),
      );
      return;
    } else {
      dispatch(
        updatePendingField({
          ...value,
          error: null,
        }),
      );
      dispatch(
        updateFollowUpError({
          id: value?.follow_up,
          errors: {
            [value?.field_name as string]: null,
          },
        }),
      );
    }
  };

  const handleElementValueChange = (val: unknown, ...args: unknown[]) => {
    if (followUp?.is_section)
      dispatch(
        updateFollowUpError({
          id: followUp?.follow_up,
          errors: {
            [followUp?.field_name as string]: null,
          },
        }),
      );

    const updateValue = (val: unknown): TField => {
      const updatedValue = {
        ...followUp,
        updated_value: {
          [followUp?.field_name as string]: val,
        },
        form_value: {
          [followUp?.field_name as string]: val,
        },
        error: null,
      };
      dispatch(updatePendingField(updatedValue));
      return updatedValue as TField;
    };

    if (!val) {
      updateValue(val);
    } else if (typeof val === 'function') {
      updateValue(val());
    } else if (
      typeof val === 'object' &&
      'currentTarget' in val &&
      'nativeEvent' in val
    ) {
      const { currentTarget } = val;
      if (currentTarget instanceof HTMLInputElement) {
        if (currentTarget.type === 'checkbox') {
          updateValue(currentTarget.checked);
        } else {
          updateValue(currentTarget.value);
        }
      } else if (
        currentTarget instanceof HTMLTextAreaElement ||
        currentTarget instanceof HTMLSelectElement
      ) {
        updateValue(currentTarget.value);
      }
    } else if (elementProps?.type === 'file') {
      const updated = updateValue(Array.isArray(val) ? val : [val]);
      _handleFieldValidation(updated);
    } else {
      updateValue(val);
    }

    if (elementProps?.onChange) {
      // @ts-expect-error fix later
      elementProps?.onChange?.(val, ...args);
    }
  };

  if (followUp) {
    const value =
      typeof followUp?.form_value?.[followUp?.field_name as string] === 'number'
        ? String(followUp?.form_value?.[followUp?.field_name as string])
        : followUp?.form_value?.[followUp?.field_name as string];

    const checked = followUp?.updated_value?.[followUp?.field_name as string]
      ? !!followUp?.updated_value?.[followUp?.field_name as string]
      : !!followUp?.form_value?.[followUp?.field_name as string];

    const getValidationMessage = () => {
      const id = elementProps?.id as string;
      const idParts = id?.split('.');
      // Array-indexed field pattern: "prefix.INDEX.fieldKey" (e.g. "accrediations.0.year")
      const isArrayIndexedField =
        idParts?.length === 3 && !isNaN(parseInt(idParts[1]));

      const fieldName: string = isNestedField ? idParts?.[1] : id;

      if (
        isSection &&
        !isEveryNull(sectionFollowUp?.errors) &&
        sectionFollowUp?.errors?.[fieldName]
      ) {
        return JSON.parse(
          sectionFollowUp?.errors?.[fieldName] as unknown as string,
        )?.issues?.[0]?.message;
      }

      if (followUp?.error) {
        try {
          const parsedError = JSON.parse(followUp.error as unknown as string);
          const issues: Array<{
            path: (string | number)[];
            message: string;
          }> = parsedError?.issues ?? [];

          if (isArrayIndexedField) {
            const arrayIndex = parseInt(idParts[1]);
            const fieldKey = idParts[2];
            return issues.find(
              (issue) =>
                String(issue.path?.[0]) === String(arrayIndex) &&
                issue.path?.[1] === fieldKey,
            )?.message;
          }

          // For the parent/switch, only show top-level errors (not child elements)
          const topLevelIssues = issues.filter((issue) =>
            isNaN(parseInt(String(issue.path?.[0]))),
          );
          return topLevelIssues[0]?.message;
        } catch {
          return undefined;
        }
      }

      return undefined;
    };

    return (
      <Paper bg={followUp ? 'transparent' : 'gray.0'} radius="xl" p={0}>
        <Box
          bg={
            isSection
              ? 'transparent'
              : followUp.status === 'fixed'
                ? 'blue.1'
                : 'orange.0'
          }
          p={isSection ? '' : 'md'}
        >
          {!isSection && (
            <Flex justify="space-between" align="center" mb="xs">
              <Group justify="space-between" w="100%">
                <Group gap="xs">
                  {typeof elementProps?.label === 'string' ? (
                    <Translation tkey={elementProps?.label} />
                  ) : elementProps?.label ? (
                    elementProps?.label
                  ) : (
                    <div />
                  )}
                  <ThemeIcon c="gray.6" variant="subtle">
                    <IconFlag size={16} />
                  </ThemeIcon>
                </Group>
                {followUp?.status === 'pending' ? (
                  <Button
                    onClick={handleOpenMarkAsFixedModal}
                    disabled={!!followUp?.error}
                  >
                    Mark as Fixed
                  </Button>
                ) : (
                  followUp?.status === 'fixed' && (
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
                        bg="white"
                        onClick={handleOpenMarkAsFixedModal}
                      >
                        <IconNotes size={16} />
                      </ActionIcon>
                    </Group>
                  )
                )}
              </Group>
            </Flex>
          )}
          {/* @ts-expect-error fix later */}
          <FormElements
            {...(isSection ? elementProps : omit(elementProps, ['label']))}
            {...(elementProps?.type === 'file' && {
              DropzoneProps: {
                ...(elementProps as FileInputProps)?.DropzoneProps,
                disabled: followUp?.status === 'fixed',
              },
            })}
            {...(['checkbox', 'switch'].includes(elementProps?.type)
              ? {
                  checked:
                    elementProps?.manualControls?.checked?.(followUp) ??
                    checked,
                }
              : {
                  value:
                    elementProps?.manualControls?.value?.(followUp) ?? value,
                })}
            onChange={
              elementProps?.manualControls?.onChange
                ? (val: unknown, ...args: unknown[]) => {
                    elementProps?.manualControls?.onChange?.(
                      followUp,
                      val,
                      ...args,
                    );
                  }
                : (val: unknown, ...args: unknown[]) => {
                    handleElementValueChange(val, ...args);
                  }
            }
            onBlur={
              elementProps?.manualControls?.onBlur
                ? (...args: unknown[]) => {
                    if (elementProps?.type !== 'file') _handleFieldValidation();
                    elementProps?.manualControls?.onBlur?.(followUp, ...args);
                  }
                : () => {
                    if (elementProps?.type !== 'file') _handleFieldValidation();
                  }
            }
            disabled={followUp?.status === 'fixed'}
            error={elementProps?.type !== 'checkbox' && getValidationMessage()}
          />
          {'helperText' in elementProps && (
            <HelperText helperText={elementProps?.helperText as ReactNode} />
          )}
        </Box>
      </Paper>
    );
  }
  const alreadyFixedField = alreadyFixedFields?.find((field) => {
    if (field?.is_section && field?.section !== section) return;
    const key = getKey(elementProps?.id as string);
    return isPseudoSection
      ? field?.field_name === section || field.field_name === key
      : field.field_name === key;
  });

  const enableRenewalFieldsCondition =
    !!irc?.under_renewal &&
    followUpMode &&
    ['paid_amount', 'payment_proof', 'commitment_letter'].includes(
      elementProps?.id as string,
    );

  return (
    <FormElements
      {...({
        ...elementProps,
        disabled:
          elementProps?.disabled ||
          (enableRenewalFieldsCondition ? false : followUpMode),
        ...(elementProps?.type === 'file' && {
          DropzoneProps: {
            ...(elementProps as FileInputProps)?.DropzoneProps,
            disabled:
              elementProps?.disabled ||
              (enableRenewalFieldsCondition ? false : followUpMode),
          },
        }),
        ...(followUpMode &&
          alreadyFixedField && {
            value: elementProps?.fixedFollowUpControl?.value
              ? elementProps?.fixedFollowUpControl?.value(
                  alreadyFixedField as TField,
                )
              : alreadyFixedField &&
                  alreadyFixedField?.updated_value?.[
                    getKey(elementProps?.id as string)
                  ] !== undefined &&
                  elementProps?.type === 'select'
                ? alreadyFixedField?.updated_value?.[
                    getKey(elementProps?.id as string)
                  ]
                  ? String(
                      alreadyFixedField?.updated_value?.[
                        getKey(elementProps?.id as string)
                      ],
                    )
                  : String(
                      alreadyFixedField?.form_value?.[
                        getKey(elementProps?.id as string)
                      ],
                    )
                : alreadyFixedField?.updated_value?.[
                      getKey(elementProps?.id as string)
                    ]
                  ? alreadyFixedField?.updated_value?.[
                      getKey(elementProps?.id as string)
                    ]
                  : alreadyFixedField?.form_value?.[
                      getKey(elementProps?.id as string)
                    ],
            checked: elementProps?.fixedFollowUpControl?.checked
              ? elementProps?.fixedFollowUpControl?.checked(
                  alreadyFixedField as TField,
                )
              : alreadyFixedField?.updated_value?.[
                    getKey(elementProps?.id as string)
                  ]
                ? alreadyFixedField?.updated_value?.[
                    getKey(elementProps?.id as string)
                  ]
                : alreadyFixedField?.form_value?.[
                    getKey(elementProps?.id as string)
                  ],
          }),
      } as TFormElements)}
    />
  );
}
