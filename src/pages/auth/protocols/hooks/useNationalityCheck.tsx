import { appSelector } from '@/redux/slices/app.slice';
import { useUserQuery } from '@hooks/useUserQuery';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';

export default function useNationalityCheck() {
  const { platformNationality } = useSelector(appSelector);
  const { settings } = useAppSettings('protocol_settings');
  const userData = useUserQuery();

  const checkNationality = useCallback(
    (nationality: string): boolean => {
      if (
        String(platformNationality) &&
        String(nationality) &&
        platformNationality === String(nationality).toUpperCase()
      )
        return true;
      return false;
    },
    [platformNationality],
  );

  const shouldPiBeNational = useCallback((): boolean => {
    return !!settings?.required_national_pi;
  }, [settings?.required_national_pi]);

  const isValueNational = useCallback(
    (nationality?: string): boolean => {
      const userNationality: string =
        nationality || userData?.data?.data?.nationality || '';
      if (!userNationality) return false;
      if (shouldPiBeNational() && checkNationality(userNationality))
        return true;
      return false;
    },
    [shouldPiBeNational, checkNationality],
  );

  return {
    shouldPiBeNational,
    isValueNational,
  };
}
