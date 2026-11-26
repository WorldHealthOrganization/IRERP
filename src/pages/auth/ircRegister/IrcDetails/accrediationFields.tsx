import { IListReponse } from '@/interface/api.interface';
import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import {
  followUpAccreditationSchema,
  TAccrediation,
} from '@/validations/accrediation.validation';
import { TField } from '@/validations/followup.validation';
import { type IrcDetailsType } from '@/validations/irc.validation';
import { TFieldSet } from '@components/Form';
import useFetch from '@hooks/useFetch';
import { ActionIcon, Group, Stack } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconX } from '@tabler/icons-react';
import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { validateField } from '../components/ircFormElement.utils';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';

interface accrediationFieldsProps {
  index: number;
  form: UseFormReturnType<IrcDetailsType>;
  isRemovable: boolean;
  removeAgencyFields: (index: number) => void;
}
export default function AccrediationFields({
  index,
  form,
  isRemovable,
  removeAgencyFields,
}: accrediationFieldsProps) {
  const dispatch = useDispatch();
  const accrediationData = useFetch<'get', IListReponse<TAccrediation>>(
    '/accrediting-agencies/',
    'get',
  );
  const irc = useSelector((state: RootState) => state.irc.myIrc);
  const ircId = irc?.id;

  const followUp = useSelector((state: RootState) =>
    state.followup.pendingFields.find(
      (field) => field.field_name === 'accreditation',
    ),
  );

  const selectedAcc = useMemo(() => {
    if (followUp) {
      if (
        followUp?.updated_value?.accreditation &&
        Array.isArray(followUp?.updated_value?.accreditation)
      ) {
        return followUp?.updated_value?.accreditation
          .filter(
            (acc: IrcDetailsType['accrediations'][0]) =>
              acc.accrediting_agency !== '',
          )
          .map((acc: IrcDetailsType['accrediations'][0]) =>
            String(acc.accrediting_agency),
          );
      }
      if (
        followUp?.form_value?.accreditation &&
        Array.isArray(followUp?.form_value?.accreditation)
      ) {
        return followUp?.form_value?.accreditation
          .filter(
            (acc: IrcDetailsType['accrediations'][0]) =>
              acc.accrediting_agency !== '',
          )
          .map((acc: IrcDetailsType['accrediations'][0]) =>
            String(acc.accrediting_agency),
          );
      }
    }
    return form
      .getValues()
      .accrediations.filter(
        (acc: IrcDetailsType['accrediations'][0]) =>
          acc.accrediting_agency !== '',
      )
      .map((acc: IrcDetailsType['accrediations'][0]) =>
        String(acc.accrediting_agency),
      );
  }, [followUp, form.getValues()?.accrediations]);

  const accrediations: IrcDetailsType['accrediations'] = useMemo(() => {
    if (followUp) {
      if (followUp?.updated_value?.accreditation) {
        if (Array.isArray(followUp?.updated_value?.accreditation)) {
          return followUp?.updated_value?.accreditation;
        }
      } else if (Array.isArray(followUp?.form_value?.accreditation)) {
        return followUp?.form_value?.accreditation;
      }

      return [];
    }
    return form.getValues().accrediations;
  }, [followUp, form.getValues()]);

  const accrediationOptions = useMemo(() => {
    const options = accrediationData.data?.data?.results
      ?.filter((acc) => {
        if (
          String(acc.id) === String(accrediations?.[index]?.accrediting_agency)
        )
          return true;
        return !selectedAcc.includes(String(acc.id));
      })
      .map((acc) => ({
        label: acc?.name ?? '',
        value: String(acc.id),
      }));
    if (Array.isArray(options)) return options;
    return [];
  }, [
    accrediations,
    accrediationData?.data?.data?.results,
    selectedAcc,
    followUp?.updated_value,
  ]);

  function updateAccreditationAgencyInRedux(_: unknown, value: string) {
    const newAccreditations = accrediations?.map((acc, i) => {
      if (i === index) {
        return {
          ...acc,
          irc: ircId,
          accrediting_agency: value,
        };
      }
      return acc;
    });

    const err = validateField(followUpAccreditationSchema, newAccreditations);

    dispatch(
      updatePendingField({
        ...followUp,
        updated_value: {
          accreditation: newAccreditations,
        },
        error: err ? JSON.stringify(err) : null,
      }),
    );
  }

  function updateAccreditationYearInRedux(_: unknown, value: string) {
    const newAccreditations = accrediations?.map((acc, i) => {
      if (i === index) {
        return {
          ...acc,
          irc: ircId,
          year: value,
        };
      }
      return acc;
    });

    const err = validateField(followUpAccreditationSchema, newAccreditations);

    dispatch(
      updatePendingField({
        ...followUp,
        updated_value: {
          accreditation: newAccreditations,
        },
        error: err ? JSON.stringify(err) : null,
      }),
    );
  }

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            span: 8,
            id: `accrediations.${index}.accrediting_agency`,
            type: 'select',
            data: accrediationOptions,
            label: 'Accrediting Agency Name',
            placeholder: 'e.g., NHRC(Nepal Health Research Council)',
            allowDeselect: false,
            manualControls: {
              value(field: TField) {
                if (Array.isArray(field?.updated_value?.accreditation)) {
                  return String(
                    field?.updated_value?.accreditation?.[index]
                      ?.accrediting_agency ?? '',
                  );
                } else if (Array.isArray(field?.form_value?.accreditation)) {
                  return String(
                    field?.form_value?.accreditation?.[index]
                      ?.accrediting_agency ?? '',
                  );
                }

                return '';
              },
              onChange: updateAccreditationAgencyInRedux,
              // onBlur: () => {},
            },
            validationSchema: followUpAccreditationSchema,
            fixedFollowUpControl: {
              value(field: TField) {
                if (Array.isArray(field?.updated_value?.accreditation)) {
                  return String(
                    field?.updated_value?.accreditation?.[index]
                      ?.accrediting_agency ?? '',
                  );
                } else if (Array.isArray(field?.form_value?.accreditation)) {
                  return String(
                    field?.form_value?.accreditation?.[index]
                      ?.accrediting_agency ?? '',
                  );
                }

                return '';
              },
            },
            // validationSchema: accreditingAgencySchema(isAccredited),
          },
          {
            span: 4,
            type: 'year-picker',
            id: `accrediations.${index}.year`,
            label: 'Year of Accrediation',
            placeholder: 'YYYY',
            maxDate: new Date(),
            valueFormat: 'YYYY',
            manualControls: {
              value(field: TField) {
                if (Array.isArray(field?.updated_value?.accreditation)) {
                  return String(
                    field?.updated_value?.accreditation?.[index]?.year ?? '',
                  );
                } else if (Array.isArray(field?.form_value?.accreditation)) {
                  return String(
                    field?.form_value?.accreditation?.[index]?.year ?? '',
                  );
                }

                return '';
              },
              onChange: updateAccreditationYearInRedux,
              // onBlur: () => {},
            },
            validationSchema: followUpAccreditationSchema,
            fixedFollowUpControl: {
              value(field: TField) {
                if (Array.isArray(field?.updated_value?.accreditation)) {
                  return String(
                    field?.updated_value?.accreditation?.[index]?.year ?? '',
                  );
                } else if (Array.isArray(field?.form_value?.accreditation)) {
                  return String(
                    field?.form_value?.accreditation?.[index]?.year ?? '',
                  );
                }

                return '';
              },
            },
            // validationSchema: accreditingAgencySchema(isAccredited),
          },
        ],
      },
    ],
    [selectedAcc, accrediationOptions],
  );

  if (accrediationData.isLoading) return;

  return (
    <Stack
      p="sm"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
      })}
    >
      {isRemovable && (
        <Group justify="flex-end">
          <ActionIcon
            size="sm"
            variant="light"
            radius={'md'}
            c={'gray'}
            onClick={() => removeAgencyFields(index)}
            style={{ cursor: 'pointer' }}
          >
            <IconX size={16} strokeWidth={2} />
          </ActionIcon>
        </Group>
      )}

      <FormGeneratorWithIrcEditWrapper
        isSection
        isPseudoSection
        sectionName="accreditation"
        hideActions
        fields={fieldSets}
        form={form}
      />
    </Stack>
  );
}
