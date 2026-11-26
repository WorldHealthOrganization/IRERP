import { IResponseError } from '@/interface/api.interface';
import { fetchBrandingSuccess } from '@/redux/slices/branding.slice';
import { TAppSetting } from '@/validations/appSetting.validation';
import { appSettingsQueryOption } from '@hooks/useAppSettings';
import queryClient from '@libs/queryClient';
import { Dispatch } from '@reduxjs/toolkit';
import toastError from '@utils/toastError';

export async function refetchBrandingAndUpdateReduxStore({
  dispatch,
}: {
  dispatch: Dispatch;
}) {
  try {
    queryClient.invalidateQueries({
      queryKey: ['appSettings', { filter: 'group_name=branding' }],
    });
    const result = await queryClient.ensureQueryData(
      appSettingsQueryOption(false, { filter: `group_name=branding` }),
    );

    const brandingData: TAppSetting[] = result.data?.results || [];
    dispatch(fetchBrandingSuccess(brandingData));
  } catch (error) {
    toastError(error as IResponseError);
  }
}
