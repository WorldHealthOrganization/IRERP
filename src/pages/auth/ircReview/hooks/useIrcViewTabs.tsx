import { IListReponse } from '@/interface/api.interface';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE } from '@/route-names';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { createRoutePath } from '@utils/route.utils';
import { useMemo } from 'react';
import { Permission } from '../components/ManageRolePermission';

function useIrcTabPermission(id: ID, role: string) {
  const permissions = useFetch<'get', IListReponse<Permission>>(
    `/tab-permissions`,
    'get',
    {
      enabled: !!id && !!role,
    },
    `irc=${id}${role ? `&role=${role}` : ''}`,
  );
  const permission = ['admin', 'secretary_admin', 'super_admin'].includes(role)
    ? {
        summary: true,
        details: true,
        research_profile: true,
        membership: true,
        documents: true,
        physical_visit: true,
      }
    : permissions?.data?.data?.results?.find((p) => p?.role === role);
  return permission;
}

export default function useIrcTabs({ id, role }: { id: ID; role: string }) {
  const permission = useIrcTabPermission(id, role);
  const { settings } = usePlatformSettings();

  const tabs = useMemo(() => {
    return [
      {
        id: 'summary',
        label: 'Summary',
        path: createRoutePath(
          {
            id: String(id),
            type: 'summary',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.summary,
      },
      {
        id: 'details',
        label: `${settings?.erc_name} Details`,
        path: createRoutePath(
          {
            id: String(id),
            type: 'irc-details',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.details,
      },
      {
        id: 'research-profile',
        label: 'Research Profile',
        path: createRoutePath(
          {
            id: String(id),
            type: 'research-profile',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.research_profile,
      },
      {
        id: 'membership',
        label: 'Membership',
        path: createRoutePath(
          {
            id: String(id),
            type: 'membership',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.membership,
      },
      {
        id: 'documents',
        label: 'Supporting Documents',
        path: createRoutePath(
          {
            id: String(id),
            type: 'documents',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.documents,
      },
      {
        id: 'physical-visit',
        label: 'Physical Visits',
        path: createRoutePath(
          {
            id: String(id),
            type: 'physical-visit',
          },
          AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
        ),
        isAllowed: permission?.physical_visit,
      },
    ];
  }, [permission, role]);

  return { tabs, permission };
}
