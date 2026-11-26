import { FieldsMap } from '@/interface/fields.interface';
import { IProtocol, IProtocolForm } from '@/interface/protocol.interface';
import FormGenerator, { TFieldSet } from '@components/Form';
import DuplicateInstitutionWarning, {
  TDuplicateEntry,
} from '@components/Institution/DuplicateInstitutionWarning';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { createFuzzyOptionFilter } from '@utils/search.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useInstitutions } from './hooks/useInstitution';
import NoOfBeds from './noOfBeds';

/** Below this, a typed name is too short to safely create a new institution. */
const MIN_CREATE_LENGTH = 3;
/**
 * At or above this match confidence an existing option is a confident enough
 * match that offering "create new" is actively harmful: it invites the exact
 * duplicates this is meant to prevent.
 */
const CREATE_CONFIDENCE_THRESHOLD = 0.75;

interface InstitutionFieldsProps {
  form: UseFormReturnType<IProtocolForm>;
  reduxState: FieldsMap;
  formPrefix: string | keyof IProtocol;
}

export default function ProtocolInstitutionFields({
  form,
  reduxState,
  formPrefix,
}: InstitutionFieldsProps) {
  const { t } = useTranslation();

  const parts = formPrefix.toString().split('.');
  const currentIndex = Number(parts[parts.length - 1]);

  const { institutionsById, options, searchOptions } = useInstitutions({
    currentIndex,
  });

  const instituteId =
    form.getValues()?.implementation_plan?.site_institutions[currentIndex]
      .institution;

  /**
   * A created entry stores the typed name in `institution`, which is a bare
   * string rather than an id. That is the test used everywhere below to tell a
   * real institution apart from free text.
   */
  const isManualEntry = (value: unknown) => Number.isNaN(Number(value));

  const institute = instituteId ? institutionsById[instituteId] : undefined;
  const instituteContactName = [
    institute?.contact_person?.first_name,
    institute?.contact_person?.middle_name,
    institute?.contact_person?.last_name,
  ]
    .filter(Boolean)
    .join(' ');
  const hasInstitutePhone = !!institute?.primary_phone;
  const hasInstituteEmail = !!institute?.primary_email;
  const hasInstituteContactName = !!instituteContactName;

  const clearInstituteFields = () => {
    form.setFieldValue(`${formPrefix}.name`, '');
    form.setFieldValue(`${formPrefix}.country`, null);
    form.setFieldValue(`${formPrefix}.contact_person_name`, '');
    form.setFieldValue(`${formPrefix}.contact_person_email`, '');
    form.setFieldValue(`${formPrefix}.no_bed`, 0);
    form.setFieldValue(`${formPrefix}.contact_person_phone`, '');
    form.setFieldValue(`${formPrefix}.irc`, '');
  };

  form.watch(`${formPrefix}.institution`, ({ value }) => {
    form.setFieldValue(`${formPrefix}.irc`, '');
    if (!institutionsById || Object.keys(institutionsById).length === 0) return;
    if (!value) {
      clearInstituteFields();
    } else {
      const isManualEntry = typeof value === 'string' && isNaN(Number(value));
      const institution = institutionsById[value as string];

      form.setFieldValue(
        `${formPrefix}.name`,
        isManualEntry ? value : institution?.name,
      );
      form.setFieldValue(
        `${formPrefix}.contact_person_name`,
        isManualEntry
          ? ''
          : [
              institution?.contact_person?.first_name,
              institution?.contact_person?.middle_name,
              institution?.contact_person?.last_name,
            ]
              .filter(Boolean)
              .join(' ') || '',
      );
      form.setFieldValue(
        `${formPrefix}.contact_person_email`,
        isManualEntry ? '' : (institution?.primary_email ?? ''),
      );
      form.setFieldValue(
        `${formPrefix}.contact_person_phone`,
        isManualEntry ? '' : (institution?.primary_phone ?? ''),
      );
    }
  });

  const matcher = useMemo(
    () => createFuzzyOptionFilter(options),
    // The filter reads Mantine's parsed options, which `options` is, so this
    // index tracks the dropdown exactly.
    [options],
  );

  /**
   * Read on every render rather than subscribed to: `useForm` re-renders this
   * component on each `setFieldValue`, so a plain value stays current.
   */
  const duplicateEntry: TDuplicateEntry = useMemo(() => {
    const row =
      form.getValues()?.implementation_plan?.site_institutions[currentIndex];
    return {
      // The watcher above seeds `name` from the typed value, so either field can
      // be the source depending on when this renders.
      name: String(row?.name ?? '') || String(row?.institution ?? ''),
      contactName: String(row?.contact_person_name ?? ''),
      contactEmail: String(row?.contact_person_email ?? ''),
      contactPhone: String(row?.contact_person_phone ?? ''),
    };
  }, [form, currentIndex, form.getValues()?.implementation_plan]);

  const handleCreateOption = (search: string) => {
    const trimmed = search.trim();
    if (trimmed.length < MIN_CREATE_LENGTH) return null;
    // An existing institution already matches well enough that offering to
    // create a new one is what produces duplicates.
    if (matcher.topConfidence(trimmed) >= CREATE_CONFIDENCE_THRESHOLD)
      return null;
    return { value: `NEW:${trimmed}`, label: trimmed };
  };

  /**
   * Selecting a suggested institution swaps the manual entry for the existing
   * record. The watch above then seeds the name and contact fields from it, so
   * no further plumbing is needed here.
   */
  const handleUseExisting = (value: string) => {
    form.setFieldValue(`${formPrefix}.institution`, value);
  };

  const fields: TFieldSet[] = [
    {
      fields: [
        {
          id: `${formPrefix}.institution`,
          reference: 'institution',
          type: 'fuzzy-select',
          span: 12,
          label: (
            <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.institution.selectInstitution.label" />
          ),
          data: options,
          filterOptions: matcher.filter,
          createOption: handleCreateOption,
          searchable: true,
          clearable: true,
          allowDeselect: true,
          placeholder: t(
            'protocols.steps.implementationPlan.researchSites.inputs.institution.selectInstitution.placeholder',
          ),
          description: t(
            'protocols.steps.implementationPlan.researchSites.inputs.institution.selectInstitution.desc',
          ),
        },
        ...(spreadOnCondition(!!instituteId, [
          {
            id: `${formPrefix}.name`,
            reference: 'name',
            type: 'text',
            span: 12,
            disabled: !!institute,
            label:
              'protocols.steps.implementationPlan.researchSites.inputs.institution.institutionName.label',
          },
          {
            id: `${formPrefix}.contact_person_phone`,
            reference: 'contact_person_phone',
            type: 'phone',
            span: 4,
            disabled: !!institute && hasInstitutePhone,
            label: (
              <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.institution.siteContactPhone.label" />
            ),
            placeholder: t(
              'protocols.steps.implementationPlan.researchSites.inputs.institution.siteContactPhone.placeholder',
            ),
          },
          {
            id: `${formPrefix}.contact_person_email`,
            reference: 'contact_person_email',
            type: 'text',
            span: 4,
            disabled: !!institute && hasInstituteEmail,
            label: (
              <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.institution.siteContactEmail.label" />
            ),
            placeholder: 'Enter Site Contact Email Address',
          },
          {
            id: `${formPrefix}.contact_person_name`,
            reference: 'contact_person_name',
            type: 'text',
            span: 4,
            disabled: !!institute && hasInstituteContactName,
            label: (
              <Translation tkey="protocols.steps.implementationPlan.researchSites.inputs.institution.siteContactName.label" />
            ),
            placeholder: 'Enter Site Contact Person Name',
          },
        ]) as []),
      ],
    },
  ];

  return (
    <>
      <FormGenerator fields={fields} form={form} reduxState={reduxState} />
      {isManualEntry(instituteId) && (
        <DuplicateInstitutionWarning
          entry={duplicateEntry}
          options={searchOptions}
          isLocked={false}
          // This form has no country field, so a name match cannot be gated on
          // one. The panel stays advisory, which keeps the weaker guarantee
          // acceptable.
          requireCountryForNameMatch={false}
          onUseExisting={handleUseExisting}
        />
      )}
      {!!instituteId && (
        <Paper px={rem(12)} bg="gray.1">
          <NoOfBeds formPrefix={formPrefix} />
        </Paper>
      )}
    </>
  );
}
