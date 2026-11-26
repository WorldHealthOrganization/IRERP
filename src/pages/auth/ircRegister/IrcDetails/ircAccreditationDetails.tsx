import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { followUpAccreditationSchema } from '@/validations/accrediation.validation';
import { type IrcDetailsType } from '@/validations/irc.validation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { Button, Flex, rem, Stack, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import IrcFormElements from '../components/IrcFormElements';
import { validateField } from '../components/ircFormElement.utils';
import AccrediationFields from './accrediationFields';

export default function IrcAccreationDetails({
  form,
}: PropsWithForm<IrcDetailsType>) {
  const { type } = useParams();
  const isFollowUpMode = type === 'edit' || type === 'renew';

  const dispatch = useDispatch();

  const baseFollowups = useSelector((state: RootState) => state.followup);

  const isAlreadyFixedAccreditation: boolean =
    !!baseFollowups?.alreadyFixedFields?.find(
      (f) => f?.field_name === 'accreditation' && f?.status === 'fixed',
    );

  const isFixedAccreditation: boolean = !!baseFollowups?.pendingFields?.find(
    (f) => f?.field_name === 'accreditation' && f?.status === 'fixed',
  );

  const followUp = isAlreadyFixedAccreditation
    ? baseFollowups?.alreadyFixedFields?.find(
        (followUp) => followUp.field_name === 'accreditation',
      )
    : baseFollowups?.pendingFields?.find(
        (followUp) => followUp.field_name === 'accreditation',
      );

  const followUpAccrediations = (() =>
    Array.isArray(followUp?.updated_value?.accreditation) &&
    followUp?.updated_value?.accreditation.length > 0
      ? followUp?.updated_value?.accreditation
      : Array.isArray(followUp?.form_value?.accreditation) &&
          followUp?.form_value?.accreditation.length > 0
        ? followUp?.form_value?.accreditation
        : [])();

  const isDisableAddButton: boolean = (() => {
    if (isFollowUpMode) {
      if (!followUp) {
        return true;
      } else {
        return (
          followUp?.status === 'fixed' || followUpAccrediations?.length >= 3
        );
      }
    } else {
      return form.getValues().accrediations?.length >= 3;
    }
  })();

  function addAccrediationFields() {
    if (isFollowUpMode) {
      dispatch(
        updatePendingField({
          ...followUp,
          updated_value: {
            accreditation: [
              ...followUpAccrediations,
              {
                accrediting_agency: '',
                year: '',
              },
            ],
          },
        }),
      );
    } else {
      form.insertListItem('accrediations', {
        accrediting_agency: '',
        year: '',
      });
    }
  }

  const removeAgencyFields = (index: number) => {
    if (isFollowUpMode) {
      if (followUpAccrediations?.length > 1) {
        const remainingAccreditations = followUpAccrediations.filter(
          (_, i) => i !== index,
        );
        const err = validateField(
          followUpAccreditationSchema,
          remainingAccreditations,
        );

        dispatch(
          updatePendingField({
            ...followUp,
            updated_value: {
              accreditation: remainingAccreditations,
            },
            error: err ? JSON.stringify(err) : null,
          }),
        );
      }
    }
    if (form.getValues().accrediations?.length > 1) {
      form.removeListItem('accrediations', index);
    }
  };

  const checkIsRemovable = (index: number): boolean => {
    if (
      isFollowUpMode &&
      (isAlreadyFixedAccreditation || isFixedAccreditation)
    ) {
      return false;
    }
    return index > 0;
  };

  return (
    <Stack gap={rem(0)} mb={rem(26)}>
      <Text fz="body_m" fw={500} mb={rem(8)}>
        Additional Accreditation Details
      </Text>

      <FormGeneratorWithIrcEditWrapper
        isSection
        sectionName="accreditation"
        isPseudoSection
        validationSchema={followUpAccreditationSchema}
      >
        <IrcFormElements
          isPseudoSection
          section="accreditation"
          elementProps={{
            id: 'is_accredited',
            label:
              'This IRC is accredited by a recognized national or international agency',
            type: 'switch',
            checked: form.getValues().is_accredited,
            ...form.getInputProps('is_accredited', { type: 'checkbox' }),
            manualControls: {
              checked(field) {
                const length = Array.isArray(
                  field?.updated_value?.accreditation,
                )
                  ? field?.updated_value?.accreditation?.length
                  : Array.isArray(field?.form_value?.accreditation)
                    ? field?.form_value?.accreditation?.length
                    : 0;
                return length > 0;
              },
              onChange(field, e) {
                const accreditation = Array.isArray(
                  field?.updated_value?.accreditation,
                )
                  ? field?.updated_value?.accreditation
                  : Array.isArray(field?.form_value?.accreditation)
                    ? field?.form_value?.accreditation
                    : [];
                if ('target' in (e as React.ChangeEvent<HTMLInputElement>))
                  if (
                    (e as React.ChangeEvent<HTMLInputElement>).target.checked
                  ) {
                    dispatch(
                      updatePendingField({
                        ...field,
                        updated_value: {
                          accreditation: accreditation?.length
                            ? accreditation
                            : [
                                {
                                  accrediting_agency: '',
                                  year: '',
                                },
                              ],
                        },
                      }),
                    );
                  } else {
                    dispatch(
                      updatePendingField({
                        ...field,
                        updated_value: {
                          accreditation: [],
                        },
                        form_value: {
                          accreditation: [],
                        },
                      }),
                    );
                  }
              },
              // onBlur() {},
            },
          }}
          // validationSchema={followUpAccreditingSchema}
        />
        {(isFollowUpMode
          ? followUpAccrediations?.length > 0
          : form.getValues().is_accredited) && (
          <Stack>
            {isFollowUpMode
              ? followUpAccrediations?.length > 0 &&
                followUpAccrediations.map((_accrediation, index) => (
                  <AccrediationFields
                    key={index}
                    index={index}
                    isRemovable={checkIsRemovable(index)}
                    removeAgencyFields={removeAgencyFields}
                    form={form}
                  />
                ))
              : form.getValues().accrediations?.length > 0 &&
                form
                  .getValues()
                  .accrediations.map((_accrediation, index) => (
                    <AccrediationFields
                      key={index}
                      index={index}
                      isRemovable={checkIsRemovable(index)}
                      removeAgencyFields={removeAgencyFields}
                      form={form}
                    />
                  ))}
            <Flex justify="start">
              <Button
                variant="default"
                size="sm"
                fw="500"
                leftSection={<IconPlus size={18} />}
                onClick={addAccrediationFields}
                disabled={isDisableAddButton}
              >
                Add Agency
              </Button>
            </Flex>
          </Stack>
        )}
      </FormGeneratorWithIrcEditWrapper>
    </Stack>
  );
}
