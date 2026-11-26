import { COMPLETE_REGISTER_IRC_FULL_ROUTE } from '@/route-names';
import { createRoutePath } from '@utils/route.utils';
import { NavigateFunction } from 'react-router-dom';

export default function formNavigator(
  navigate: NavigateFunction,
  {
    searchParams,
    type,
    nextStep,
  }: {
    searchParams?: URLSearchParams;
    type?: string;
    nextStep?: string;
    ircId?: ID;
  },
) {
  navigate(
    createRoutePath(
      {
        type: type ?? '',
        step: nextStep || '',
      },
      COMPLETE_REGISTER_IRC_FULL_ROUTE,
    ) + (searchParams?.get('id') ? `?id=${searchParams?.get('id')}` : ''),
  );
}
