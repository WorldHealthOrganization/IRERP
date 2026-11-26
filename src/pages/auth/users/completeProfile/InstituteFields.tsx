import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse } from '@/interface/api.interface';
import { RootState } from '@/redux/store';
import { TDegree } from '@/validations/degree.validation';
import { Institution } from '@/validations/institution.validation';
import { ProfessionalInformation } from '@/validations/user.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import FormElements from '@components/Form/Elements';
import { NEW_VALUE_PREFIX } from '@components/Form/selectConstants';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { Alert, Center, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconCheck, IconInfoCircle, IconX } from '@tabler/icons-react';
import { createFuzzyOptionFilter } from '@utils/search.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import DuplicateInstitutionWarning, {
  TDuplicateEntry,
  TInstitutionOption,
} from '@components/Institution/DuplicateInstitutionWarning';
import AddressFields from './AddressFields';

/** Below this, a typed name is too short to safely create a new institution. */
const MIN_CREATE_LENGTH = 3;
/**
 * At or above this match confidence an existing option is a confident enough match
 * that offering "create new" is actively harmful: it invites the exact
 * duplicates this is meant to prevent.
 */
const CREATE_CONFIDENCE_THRESHOLD = 0.75;

export default function InstituteFields({
  form,
  index,
  isRemovable,
  mode,
  removeInstituteFields,
  institutionValues,
}: PropsWithForm<ProfessionalInformation> & {
  index: number;
  isRemovable: boolean;
  institutionValues: ProfessionalInformation['institutions'][0];
  removeInstituteFields: (index: number) => void;
}) {
  const { t } = useTranslation();
  const isSm = useMediaQuery('(min-width: 980px)');
  const [currentStatus, setCurrentStatus] = useState<string>(
    form.getValues()?.institutions[index]?.working_status || 'faculty',
  );
  const myActiveIrc = useSelector((state: RootState) => state.irc.myActiveIrc);

  const instituteData = useFetch<'get', IListReponse<Institution>>(
    '/institutions',
    'get',
    {},
    'limit=all',
  );

  const institutions = form.getValues().institutions;
  const currentInstitution = String(institutions[index]?.institution ?? '');
  /**
   * Primitive memo key. Deriving `selectedInstitutions` inline produced a new
   * array on every render, which invalidated the options memo below and in turn
   * reset any in-progress search inside the select.
   */
  const selectedInstitutionsKey = institutions
    .map((inst) => String(inst.institution ?? ''))
    .join('|');

  const instituteOptions: TInstitutionOption[] = useMemo(() => {
    const selected = selectedInstitutionsKey.split('|');
    const results = instituteData.data?.data.results ?? [];
    return results
      .filter((institute) => {
        const id = String(institute.id);
        // Always keep this row's own selection so the current value renders.
        if (id === currentInstitution) return true;
        return !selected.includes(id);
      })
      .map((institute) => ({
        value: String(institute.id),
        label: institute?.name ?? '',
        keywords: institute?.acronyms ?? '',
        country: institute?.country ?? '',
        state: institute?.state ?? '',
        city: institute?.city ?? '',
      }));
  }, [
    instituteData?.data?.data?.results,
    selectedInstitutionsKey,
    currentInstitution,
  ]);

  const matcher = useMemo(
    () => createFuzzyOptionFilter(instituteOptions),
    [instituteOptions],
  );

  const institueOptions = useMemo(
    // Shown as "Institute, District"; matching and duplicates use the plain name
    () =>
      instituteOptions.map(({ value, label, city }) => ({
        value,
        label: formatInstitutionName(label, city),
      })),
    [instituteOptions],
  );

  const degreeDate = useFetch<'get', IListReponse<TDegree>>(
    '/degrees',
    'get',
    {},
    'limit=all',
  );
  const degreeOptions =
    degreeDate.data?.data.results?.map((degree) => ({
      label: degree.name,
      value: String(degree.id),
    })) || [];

  const fieldSets: TFieldSet[] = [
    {
      legend: '',
      fields: [
        {
          span: 12,
          id: `institutions.${index}.working_status`,
          type: 'segmented',
          fullWidth: isSm ? false : true,
          orientation: isSm ? 'horizontal' : 'vertical',
          label: 'Current Status within the institution',
          value: currentStatus,
          defaultValue: currentStatus,
          required: true,
          onChange: (value: string) => {
            setCurrentStatus(value);
            form.setFieldValue(`institutions.${index}.working_status`, value);
            if (currentStatus === 'administrative_staff') {
              form.setFieldValue(`institutions.${index}.designation`, '');
              form.setFieldValue(`institutions.${index}.degree`, '');
            }
          },
          data: [
            {
              value: 'faculty',
              label: (
                <Center style={{ gap: 10 }}>
                  <Text>
                    <Translation tkey="institution.workingStatusValues.faculty" />
                  </Text>
                  {currentStatus === 'faculty' && <IconCheck size={18} />}
                </Center>
              ),
            },
            {
              value: 'student',
              label: (
                <Center style={{ gap: 10 }}>
                  <Text>
                    <Translation tkey="institution.workingStatusValues.student" />
                  </Text>
                  {currentStatus === 'student' && <IconCheck size={18} />}
                </Center>
              ),
            },
            {
              value: 'administrative_staff',
              label: (
                <Center style={{ gap: 10 }}>
                  <Text>
                    <Translation tkey="institution.workingStatusValues.administrativeStaff" />
                  </Text>
                  {currentStatus === 'administrative_staff' && (
                    <IconCheck size={18} />
                  )}
                </Center>
              ),
            },
            {
              value: 'other',
              label: (
                <Center style={{ gap: 10 }}>
                  <Text>
                    <Translation tkey="institution.workingStatusValues.other" />
                  </Text>
                  {currentStatus === 'other' && <IconCheck size={18} />}
                </Center>
              ),
            },
          ],
        },
        ...(spreadOnCondition(currentStatus == 'faculty', [
          {
            span: 12,
            id: `institutions.${index}.designation`,
            type: 'text',
            label: 'Official Designation',
            placeholder: 'Enter Designation',
            required: true,
          },
        ]) as []),
        ...(spreadOnCondition(currentStatus == 'student', [
          {
            span: 12,
            id: `institutions.${index}.degree`,
            type: 'select',
            data: degreeOptions,
            label: 'Degree Program',
            placeholder: 'Select Degree Program',
          },
        ]) as []),
        ...(spreadOnCondition(currentStatus == 'other', [
          {
            span: 12,
            id: `institutions.${index}.current_status`,
            type: 'text',
            label: 'Your Current Status',
            placeholder: 'Your current status',
            required: true,
          },
        ]) as []),
        {
          id: `institutions.${index}.department`,
          span: 12,
          type: 'text',
          label: 'Department Affiliation',
          placeholder: 'Department Affiliation',
          required: true,
        },
      ],
    },
  ];

  const isManualEntry = (value: unknown) => Number.isNaN(Number(value));

  /**
   * Selecting an existing institution must drop the fields that only apply to a
   * manually entered one, and the reverse must seed them.
   *
   * A created entry stores the typed name in `institution`, so "is this a real
   * institution or free text" is decided by whether the value is numeric — the
   * same test used to decide whether to render the address block below.
   */
  const handleInstituteSelect = (index: number) => {
    const institution = form.getValues().institutions[index];

    if (isManualEntry(institution.institution)) {
      form.setFieldValue(`institutions.${index}`, {
        ...institution,
        institution_name:
          institution.institution_name || String(institution.institution ?? ''),
        country: institution.country || '',
        state: institution.state || '',
        city: institution.city || '',
      });
    } else {
      const {
        institution_name: _institution_name,
        country: _country,
        state: _state,
        city: _city,
        ...rest
      } = institution;
      form.setFieldValue(`institutions.${index}`, rest);
    }
  };

  /** Swaps a manual entry for the existing institution the user recognised. */
  const handleUseExistingInstitution = (index: number, value: string) => {
    const current = form.getValues().institutions[index];
    // Seed from the matched institution so switching does not silently discard
    // the location the user had already typed for this row.
    const matched = instituteOptions.find(
      (option) => option.value === String(value),
    );

    form.setFieldValue(`institutions.${index}`, {
      ...current,
      institution: value,
      institution_name: '',
      country: matched?.country ?? '',
      state: matched?.state ?? '',
      city: matched?.city ?? '',
    });
  };

  /**
   * Read on every render so the panel stays current: `useForm` re-renders this
   * component on each `setFieldValue`, which rebuilds the entry.
   */
  const duplicateEntry: TDuplicateEntry = useMemo(() => {
    const value = form.getValues().institutions?.[index];
    // A created entry stores the typed name in `institution`; `institution_name`
    // mirrors it. Either is acceptable as the source.
    const name =
      String(value?.institution_name ?? '') || String(value?.institution ?? '');
    return {
      name: name.trim(),
      country: String(value?.country ?? ''),
      state: String(value?.state ?? ''),
      city: String(value?.city ?? ''),
    };
  }, [form, index, form.getValues().institutions?.[index]]);

  const handleCreateOption = (search: string) => {
    const trimmed = search.trim();
    if (trimmed.length < MIN_CREATE_LENGTH) return null;
    // An existing institution already matches well enough that offering to
    // create a new one is what produces duplicates.
    if (matcher.topConfidence(trimmed) >= CREATE_CONFIDENCE_THRESHOLD)
      return null;
    return {
      value: `${NEW_VALUE_PREFIX}${trimmed}`,
      label: t('institution.addNew', { name: trimmed }),
    };
  };

  return (
    <Stack
      bg="gray.0"
      p="sm"
      style={(theme) => ({
        borderRadius: theme.radius.xl,
      })}
    >
      <Group justify="space-between">
        <Text fz="body_m" fw={500}>
          <Translation tkey="completeProfile.steps.professionalInfo.institutionDetail" />
        </Text>

        {isRemovable && !institutionValues?.is_affiliated && (
          <ThemeIcon
            size="sm"
            variant="light"
            radius={'md'}
            c={'gray'}
            onClick={() => removeInstituteFields(index)}
            style={{ cursor: 'pointer' }}
          >
            <IconX size={16} strokeWidth={2} />
          </ThemeIcon>
        )}
      </Group>
      {mode === 'edit' &&
        Number(institutionValues?.institution) ===
          Number(myActiveIrc?.institution?.id) && (
          <Alert
            variant="light"
            color="blue"
            title="IRC Institution"
            icon={<IconInfoCircle />}
          >
            This institution is related to your IRC. If you remove this IRC from
            your profile, it will affect your readiness score.
          </Alert>
        )}
      {institutionValues?.is_affiliated && (
        <Alert color="orange" icon={<IconInfoCircle size={16} />} py="xs">
          <Text fz="xs" fw={500}>
            Since, You are the member for this IRC, your affiliation to the
            institute cannot be remove or change.
          </Text>
        </Alert>
      )}
      <FormElements<'fuzzy-select'>
        type="fuzzy-select"
        id={`institutions.${index}.institution`}
        data={institueOptions}
        filterOptions={matcher.filter}
        createOption={handleCreateOption}
        onCreate={(name) => {
          form.setFieldValue(`institutions.${index}.institution_name`, name);
        }}
        nothingFoundMessage={t('institution.noResults')}
        scrollAreaProps={{
          scrollbars: 'y',
        }}
        label={
          <Translation tkey="completeProfile.steps.professionalInfo.institutions" />
        }
        placeholder={t('institution.placeholder')}
        disabled={institutionValues?.is_affiliated}
        {...form.getInputProps(`institutions.${index}.institution`)}
        onChange={(value) => {
          form.setFieldValue(`institutions.${index}.institution`, value);
          handleInstituteSelect(index);
        }}
        required
      />

      {isManualEntry(currentInstitution) && (
        <>
          <DuplicateInstitutionWarning
            entry={duplicateEntry}
            options={instituteOptions}
            isLocked={!!institutionValues?.is_affiliated}
            onUseExisting={(value) =>
              handleUseExistingInstitution(index, value)
            }
          />
          <AddressFields
            type="permanent"
            form={form}
            noStreetAddress={true}
            ids={[
              `institutions.${index}.country`,
              `institutions.${index}.state`,
              `institutions.${index}.city`,
              `institutions.${index}.street_address`,
            ]}
          />
        </>
      )}
      <FormGenerator fields={fieldSets} form={form} />
    </Stack>
  );
}
