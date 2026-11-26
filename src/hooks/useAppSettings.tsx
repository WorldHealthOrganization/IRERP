import { IListReponse } from '@/interface/api.interface';
import { TAppSetting } from '@/validations/appSetting.validation';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import cax from '@libs/cax';
import { QueryOptions, queryOptions, useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useMemo } from 'react';

export function appSettingsQueryOption(
  isPublic: boolean = true,
  options?: QueryOptions<IListReponse<TAppSetting>> & { filter?: string },
) {
  const { filter, ...queryOpts } = options || {};
  return queryOptions({
    queryKey: [`/app-settings/${isPublic ? 'public/' : ''}`, filter || null],
    queryFn: () =>
      cax(null, { noAuth: true })
        .get(
          `/app-settings${isPublic ? '/public/' : '/'}${filter ? `?${filter}` : ''}`,
        )
        .then((res: AxiosResponse<IListReponse<TAppSetting>>) => res.data)
        .catch((err: AxiosError<IListReponse<TAppSetting>>) => {
          throw err.response?.data as IListReponse<TAppSetting>;
        }),
    retry: false,
    gcTime: Infinity,
    ...queryOpts,
  });
}

export default function useAppSettings(
  isPublic?: boolean,
  options?: QueryOptions<IListReponse<TAppSetting>> & { filter?: string },
) {
  return useQuery(appSettingsQueryOption(isPublic, options));
}

export function usePlatformSettings(): {
  settings: TPlatformConfiguration;
  isLoading: boolean;
  isFetching: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: boolean;
} {
  const appSettings = useAppSettings(false, {
    filter: 'limit=all&group_name=branding',
  });

  const settings = useMemo(() => {
    if (appSettings.isSuccess) {
      const results = appSettings.data?.data?.results?.reduce(
        (
          acc: Partial<TPlatformConfiguration>,
          curr: {
            field_key?: string;
            field_value?: string | boolean | undefined;
          },
        ) => {
          if (!curr.field_key) return acc;
          const key =
            curr.field_key.toLowerCase() as keyof TPlatformConfiguration;
          let value: string | boolean | undefined = curr.field_value;

          const booleanKeys = new Set([
            'required_otp_login',
            'irc_gender_diversity',
            'irc_require_odd_numbers',
            'irc_require_payment_proof',
            'irc_require_physical_visit',
            'irc_require_non_affiliated_members',
          ]);

          if (booleanKeys.has(key)) {
            value = typeof value === 'boolean' ? value : value === 'true';
          }
          if (key) {
            // @ts-expect-error fix later
            acc[key] = value as TPlatformConfiguration[typeof key];
          }
          return acc;
        },
        {} as Partial<TPlatformConfiguration>,
      ) as TPlatformConfiguration;
      return results;
    }
  }, [appSettings.isSuccess]);

  return {
    settings: settings ?? ({} as TPlatformConfiguration),
    isLoading: appSettings.isLoading,
    isFetching: appSettings.isFetching,
    isSuccess: appSettings.isSuccess,
    isError: appSettings.isError,
    error: !!appSettings.error,
  };
}
