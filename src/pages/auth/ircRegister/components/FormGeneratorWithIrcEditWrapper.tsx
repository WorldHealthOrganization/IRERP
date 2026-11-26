import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { FieldOptions, FormGeneratorProps } from '@components/Form';
import { TFormElements } from '@components/Form/Elements';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Button,
  Fieldset,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { modals } from '@mantine/modals';
import { IconCircleCheck, IconFlag, IconNotes } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { isEveryNull } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import React, { PropsWithChildren, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ZodSchema } from 'zod';
import IrcFormElements from './IrcFormElements';
import { validateField } from './ircFormElement.utils';
import MarkasFixedModal from './Markasfixed';

export default function FormGeneratorWithIrcEditWrapper<
  T extends {
    [key: string]: unknown;
  },
>({
  fields,
  form,
  isSection,
  sectionName,
  isPseudoSection = false,
  hideActions = false,
  isNestedField = false,
  validationSchema,
  children,
}: PropsWithChildren<
  Partial<FormGeneratorProps<T>> & {
    isSection?: boolean;
    sectionName?: string;
    isPseudoSection?: boolean;
    hideActions?: boolean;
    isNestedField?: boolean;
    /** Optional schema to validate the pseudo-section field on "Mark as Fixed" click */
    validationSchema?: ZodSchema<unknown>;
  }
>) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { followUps, pendingFields } = useSelector(
    (state: RootState) => state.followup,
  );

  const sectionFollowUp = followUps?.find(
    (followUp) =>
      followUp?.section === sectionName && followUp?.status === 'pending',
  );

  const sectionFollowUpFields = pendingFields?.filter(
    (field) => String(sectionFollowUp?.id) === String(field?.follow_up),
  );

  const pendingField = pendingFields?.find(
    (field) => String(field?.field_name) === String(sectionName),
  );

  const hasFollowUp: boolean = (() => {
    if (!isSection) return false;
    if (isPseudoSection) return !!pendingField;
    if (sectionFollowUp && sectionFollowUp?.status === 'pending') return true;
    return false;
  })();

  const handleOpenMarkAsFixedModal = useCallback(() => {
    if (!hasFollowUp) return;

    // Run validation before opening the modal when a schema is provided
    if (validationSchema && isPseudoSection && pendingField) {
      const fieldName = pendingField.field_name as string;
      const valueToValidate =
        pendingField.updated_value?.[fieldName] !== undefined
          ? pendingField.updated_value?.[fieldName]
          : pendingField.form_value?.[fieldName];
      const err = validateField(validationSchema, valueToValidate);
      dispatch(
        updatePendingField({
          ...pendingField,
          error: err ? JSON.stringify(err) : null,
        }),
      );
      if (err) return; // Block modal if validation fails
    }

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
      children: (
        <MarkasFixedModal
          {...(isPseudoSection
            ? {
                followUp: pendingField,
              }
            : {
                sectionFollowUps: sectionFollowUpFields,
              })}
        />
      ),
      withCloseButton: false,
    });
  }, [pendingField, sectionFollowUpFields]);

  function getBackgroundColor(): string {
    if (!hasFollowUp) return 'transparent';
    if (isPseudoSection && pendingField) {
      return pendingField?.status === 'fixed' ? 'blue.0' : 'orange.0';
    } else if (sectionFollowUp) {
      if (sectionFollowUp?.status === 'pending') {
        return sectionFollowUp?.temp_status === 'fixed' ? 'blue.0' : 'orange.0';
      }
    }
    return 'transparent';
  }

  return (
    <Stack p={hasFollowUp ? 'md' : 0} bg={getBackgroundColor()}>
      {hasFollowUp && !hideActions && (
        <Group justify="space-between" w="100%">
          <Group gap="xs">
            {isNaN(+(sectionName as string)) &&
              normalizeSnakeCase(sectionName as string)}
            <ThemeIcon c="gray.6" variant="subtle">
              <IconFlag size={16} />
            </ThemeIcon>
          </Group>
          {(
            isPseudoSection
              ? pendingField?.status === 'pending'
              : !sectionFollowUp?.temp_status
          ) ? (
            <Button
              onClick={handleOpenMarkAsFixedModal}
              disabled={
                isPseudoSection
                  ? !!pendingField?.error
                  : !isEveryNull(sectionFollowUp?.errors)
              }
            >
              Mark as Fixed
            </Button>
          ) : (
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
          )}
        </Group>
      )}
      {fields
        ? fields?.map((fieldSet, index) => {
            return (
              <Fieldset
                legend={t(fieldSet.legend as string)}
                key={index}
                {...fieldSet}
              >
                <Stack>
                  {fieldSet.fields.map((field) => {
                    if (React.isValidElement(field)) {
                      return field;
                    }
                    if ('id' in field) {
                      const { manualControl = false, ...fieldOptions } =
                        field as FieldOptions & { manualControl?: boolean };
                      const { onChange, ...rest } = (
                        form as UseFormReturnType<T>
                      ).getInputProps(fieldOptions.id, {
                        type: field.type === 'checkbox' ? 'checkbox' : 'input',
                      });
                      return (
                        <Stack>
                          <IrcFormElements
                            isPseudoSection={isPseudoSection}
                            {...(isSection && { section: sectionName })}
                            elementProps={{
                              ...(field as TFormElements),
                              ...form?.getInputProps(field?.id, {
                                type:
                                  field.type === 'checkbox'
                                    ? 'checkbox'
                                    : 'input',
                              }),
                              ...(spreadOnCondition(!manualControl, {
                                ...rest,
                              }) as Partial<TFormElements>),
                              onChange: (p: unknown) => {
                                // @ts-expect-error fix later
                                fieldOptions?.onChange?.(p);
                                if (!manualControl) {
                                  onChange?.(p);
                                }
                              },
                              onBlur() {},
                              value: fieldOptions?.value ?? rest?.value,

                              label:
                                typeof field?.label === 'string' ? (
                                  <Translation tkey={field?.label} />
                                ) : (
                                  field?.label
                                ),
                              ...('placeholder' in field && {
                                placeholder: t(field?.placeholder as string),
                              }),
                            }}
                            validationSchema={field?.validationSchema}
                            isNestedField={isNestedField}
                            key={field?.id}
                          />
                        </Stack>
                      );
                    }
                    return null;
                  })}
                </Stack>
              </Fieldset>
            );
          })
        : children}
    </Stack>
  );
}
