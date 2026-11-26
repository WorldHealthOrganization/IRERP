import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse } from '@/interface/api.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { Institution } from '@/validations/institution.validation';
import useFetch from '@hooks/useFetch';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useMemo } from 'react';

interface UseInstitutionsParams {
  query?: Record<string, string | number | boolean>;
  enabled?: boolean;
  currentIndex?: number;
}

const { useProtocolFormContext } = protocolForm;

// Shared empty array: keeps `institutions` referentially stable while loading.
const NO_INSTITUTIONS: Institution[] = [];

export function useInstitutions(params: UseInstitutionsParams = {}) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  const { query = { limit: 'all' }, enabled = true, currentIndex } = params;

  const queryString = useMemo(
    () =>
      Object.entries(query)
        .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
        .join('&'),
    [query],
  );

  const fetchResult = useFetch<'get', IListReponse<Institution>>(
    '/institutions',
    'get',
    { enabled },
    queryString,
  );

  const institutions: Institution[] =
    fetchResult.data?.data?.results ?? NO_INSTITUTIONS;

  const institutionRows =
    form.getValues()?.implementation_plan?.site_institutions ?? [];

  const selectedInstitutions = institutionRows
    .filter((inst, idx) => {
      if (idx === currentIndex) return false;
      return inst?.institution !== '';
    })
    .map((inst) => String(inst?.institution));

  const currentId =
    currentIndex !== undefined
      ? String(institutionRows[currentIndex]?.institution ?? '')
      : '';

  const options = useMemo(
    () =>
      institutions
        .filter((institute) => {
          if (String(institute.id) === currentId) return true;
          return !selectedInstitutions.includes(String(institute.id));
        })
        .map((inst) => ({
          value: String(inst.id),
          label: inst.name
            ? formatInstitutionName(inst.name, inst.city)
            : '(Unnamed)',
        }))
        .filter((opt) => opt.value && opt.label),
    [institutions, selectedInstitutions, currentId],
  );

  const institutionsById = useMemo(() => {
    return institutions.reduce<Record<string, Institution>>((acc, inst) => {
      acc[String(inst?.id)] = inst;
      return acc;
    }, {});
  }, [institutions]);

  /**
   * The same selection as `options`, but carrying the fields the duplicate
   * warning reasons about. Kept as a separate return value because `options` is
   * consumed directly as the select's `data` and its exact `{value, label}`
   * shape is asserted in tests; widening it in place would leak matching
   * concerns into every caller of the dropdown.
   */
  const searchOptions = useMemo(
    () =>
      options.map((option) => {
        const institute = institutionsById[option.value];
        return {
          ...option,
          // Matching compares names, so the plain name (no district) here
          label: institute?.name || option.label,
          keywords: institute?.acronyms ?? '',
          country: institute?.country ?? '',
          state: institute?.state ?? '',
          city: institute?.city ?? '',
          primaryEmail: institute?.primary_email ?? '',
          primaryPhone: institute?.primary_phone ?? '',
          contactName: [
            institute?.contact_person?.first_name,
            institute?.contact_person?.middle_name,
            institute?.contact_person?.last_name,
          ]
            .filter(Boolean)
            .join(' '),
        };
      }),
    [options, institutionsById],
  );

  return {
    ...fetchResult,
    institutions,
    options,
    searchOptions,
    institutionsById,
  };
}
