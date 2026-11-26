import { IListReponse } from '@/interface/api.interface';
import {
  setPlatformCountry,
  setPlatformCountryCode,
  setPlatformNationality,
} from '@/redux/slices/app.slice';
import { Country } from '@/validations/address.validation';
import DeleteModal from '@components/Modals/modalsProvider';
import StatusModal from '@components/Modals/statusModal';
import useFetch from '@hooks/useFetch';
import { ModalsProvider } from '@mantine/modals';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';

export default function ProvidersWithRouter() {
  const dispatch = useDispatch();
  const { settings } = useAppSettings('general');
  const countries = useFetch<'get', IListReponse<Country>>(
    '/countries/',
    'get',
    {
      gcTime: Infinity,
      retry: false,
      staleTime: Infinity,
    },
    'limit=all',
  );

  useEffect(() => {
    dispatch(
      setPlatformCountryCode(
        String(settings?.system_country)?.toUpperCase() ||
          __ENV__.VITE_LOCALE?.toUpperCase(),
      ),
    );
    const systemCountry = countries?.data?.data?.results?.find(
      (country) =>
        country?.code?.toUpperCase() ===
        String(settings?.system_country)?.toUpperCase(),
    );
    if (systemCountry) {
      dispatch(setPlatformCountry(systemCountry?.name));
      dispatch(setPlatformNationality(systemCountry?.nationality));
    }
  }, [settings?.system_country, dispatch, countries?.data]);

  return (
    <>
      <ModalsProvider
        modals={{
          delete: DeleteModal,
          status: StatusModal,
        }}
      >
        <Outlet />
      </ModalsProvider>
    </>
  );
}
