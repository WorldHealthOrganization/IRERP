import {
  AUTH_DASHBOARD,
  COMPLETE_PROFILE_ROUTE,
  GET_STARTED_ROUTE,
} from '@/route-names';
import useMyIrcs from '@hooks/useMyIrcs';
import { useUserQuery } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { LoadingOverlay } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { isSomeNull } from '@utils/objectUtils';
import { isReportsPath, isSuperAdminOnlyPath } from '@utils/routeAccess';
import { createRoutePath } from '@utils/route.utils';
import { PropsWithChildren, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AuthWrapper({ children }: PropsWithChildren) {
  const [isProfileCompleteChecking, setIsProfileCompleteChecking] =
    useState(true);
  const userData = useUserQuery();
  const [accessToken] = useLocalStorage({
    defaultValue: '',
    key: __APP__.tokenKey,
    serialize: (value: string) => value,
  });
  const myIrcs = useMyIrcs();

  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isSuperAdmin = !!userData.data?.data?.is_superuser;
  const isIrcAdmin = !!myIrcs.data?.data?.results?.some(
    (member) =>
      !!member?.is_active_admin &&
      ['admin', 'secretary_admin'].includes(member?.role),
  );
  const isAccessLoading = userData.isLoading || myIrcs.isLoading;
  const isRestrictedPath =
    isSuperAdminOnlyPath(pathname) || isReportsPath(pathname);
  const hasRouteAccess = isSuperAdminOnlyPath(pathname)
    ? isSuperAdmin
    : isReportsPath(pathname)
      ? isSuperAdmin || isIrcAdmin
      : true;
  const isRouteBlocked =
    isRestrictedPath && !isAccessLoading && !hasRouteAccess;

  useEffect(() => {
    if (userData.isError && userData.error) {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: 'Unable to fetch user',
      });
      // @ts-expect-error ignore
      if (userData.error?.code === 401) {
        localStorage.removeItem(__APP__.tokenKey);
        localStorage.removeItem(__APP__.refreshTokenKey);
        navigate(GET_STARTED_ROUTE);
      }
    }
  }, [userData.isError, navigate]);

  useEffect(() => {
    setIsProfileCompleteChecking(true);
    (async function () {
      const completionData = await queryClient.fetchQuery({
        queryKey: ['/profiles/completion-check/'],
        queryFn: () => cax().get('/profiles/completion-check/'),
      });
      if (isSomeNull(await completionData?.data?.data)) {
        navigate(
          createRoutePath(
            {
              step: 'personal-information',
            },
            COMPLETE_PROFILE_ROUTE,
          ),
        );
      }
      setIsProfileCompleteChecking(false);
    })();
  }, [queryClient]);

  useEffect(() => {
    if (isRouteBlocked) {
      notifications.show({
        color: 'red',
        title: 'Access denied',
        message: 'You do not have permission to open this page.',
      });
      navigate(AUTH_DASHBOARD, { replace: true });
    }
  }, [isRouteBlocked, navigate]);

  if (
    isProfileCompleteChecking ||
    (isRestrictedPath && (isAccessLoading || isRouteBlocked))
  ) {
    return <LoadingOverlay visible />;
  }

  if (!accessToken) {
    navigate(GET_STARTED_ROUTE);
  }

  return <>{children}</>;
}
