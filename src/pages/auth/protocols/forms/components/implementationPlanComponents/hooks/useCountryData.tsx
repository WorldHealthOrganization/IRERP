import { IListReponse } from '@/interface/api.interface';
import { Country } from '@/validations/address.validation';
import useFetch from '@hooks/useFetch';
import { useCallback, useMemo } from 'react';

export const useCountryData = () => {
  const { data, isLoading, isFetching } = useFetch<
    'get',
    IListReponse<Country>
  >('/countries/', 'get', {}, 'limit=all');

  const countries: Country[] = useMemo(
    () => data?.data?.results ?? [],
    [data?.data],
  );

  const countryOptions = useMemo(
    () =>
      countries
        .map((c) => ({
          value: c?.id != null ? String(c.id) : '',
          label: c?.name?.trim() || '',
        }))
        .filter((opt) => opt.value !== '' && opt.label !== '')
        .sort((a, b) => a.label.localeCompare(b.label)),
    [countries],
  );

  const getCountryIdByCode = useCallback(
    (code: string): string | undefined =>
      countries.find((c) => c?.code === code)?.id,
    [countries],
  );
  const getCountryIdByName = useCallback(
    (name: string): string | undefined =>
      countries.find((c) => c?.name?.toLowerCase() === name?.toLowerCase())?.id,
    [countries],
  );

  const getCountryNameById = useCallback(
    (id: number): string => {
      if (!Array.isArray(countries)) return 'Unknown';

      return countries.find((c) => Number(c?.id) === id)?.name ?? 'Unknown';
    },
    [countries],
  );

  return {
    countries,
    isLoading: isLoading || isFetching,
    countryOptions,
    getCountryIdByCode,
    getCountryIdByName,
    getCountryNameById,
  };
};
