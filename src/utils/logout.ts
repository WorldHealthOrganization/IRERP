import { GET_STARTED_ROUTE } from '@/route-names';
import { store } from '@/redux/store';
import queryClient from '@libs/queryClient';
import router from '@/router';

interface PerformLogoutOptions {
  expired?: boolean;
}

export default function performLogout(options?: PerformLogoutOptions) {
  localStorage.clear();
  sessionStorage.clear();
  queryClient.clear();
  store.dispatch({ type: 'RESET_STORE' });
  const url = options?.expired
    ? `${GET_STARTED_ROUTE}?session_expired=1`
    : GET_STARTED_ROUTE;
  router.navigate(url, { replace: true });
}
