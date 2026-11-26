import { IListReponse } from '@/interface/api.interface';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import useFetch from '@hooks/useFetch';

export const useAppSettings = (groupName: string) => {
  const settingData = useFetch<'get', IListReponse<TPlatformConfiguration>>(
    '/app-settings',
    'get',
    {
      noAuth: true,
      staleTime: Infinity,
      gcTime: Infinity,
    },
    `limit=all&group_name=${groupName}`,
  );
  const isSettingLoading =
    settingData?.isLoading || settingData?.isPending || settingData?.isFetching;

  const settings = settingData?.data?.data?.results?.reduce(
    (acc, curr) => {
      const key = (curr.field_key as string).toLowerCase();

      let value: string[] | boolean | string = '';

      if (Array.isArray(curr.field_value)) {
        value = curr.field_value;
      } else if (typeof curr.field_value === 'string') {
        try {
          value = JSON.parse(curr.field_value.replace(/'/g, '"'));
        } catch {
          value = String(curr.field_value);
        }
      }

      const booleanKeys = new Set([
        'required_otp_login',
        'irc_gender_diversity',
        'irc_require_odd_numbers',
        'irc_require_payment_proof',
        'irc_require_physical_visit',
        'irc_require_non_affiliated_members',
      ]);

      if (booleanKeys.has(key)) {
        value = value === 'true' || value === true;
      }

      acc[key] = value;
      return acc;
    },
    {} as Record<string, unknown>,
  );

  return {
    settings,
    isLodind: isSettingLoading,
    isFetched: settingData?.isFetched,
    refetch: settingData?.refetch,
  };
};
