import { IListReponse } from '@/interface/api.interface';
import { DropdownType, IDropdown } from '@/interface/dropdown.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export interface UseDropdownOptionsProps {
  type: DropdownType;
  replaceUrl?: string;
  options?: Partial<UseQueryOptions<IListReponse<IDropdown>>>;
}

export default function useDropdownOptions({
  type,
  replaceUrl,
  options,
}: UseDropdownOptionsProps) {
  const dropdownQueryOptions = queryOptions({
    staleTime: Infinity,
    ...options,
    queryKey: ['/dropdown/', type],
    queryFn: () =>
      cax()
        .get(replaceUrl ? replaceUrl : `/dropdown/?limit=all&type=${type}`)
        .then((res: AxiosResponse<IListReponse<IDropdown>>) => res.data)
        .catch((err: AxiosError<IListReponse<IDropdown>>) => {
          throw err.response?.data;
        }),
  });
  const query = useQuery(dropdownQueryOptions);
  const opts = Array.from(
    new Map(
      (query?.data?.data?.results || [])
        .filter((item) => item?.id != null && item?.value != null)
        .map((item) => [
          String(item.id),
          {
            value: String(item.id),
            label: String(item.value),
            key: String(item.key),
          },
        ]),
    ).values(),
  );
  return [opts, query] as const;
}
