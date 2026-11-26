import { RootState } from '@/redux/store';
import { RoleType } from '@/validations/user.validation';
import { useUserQuery } from '@hooks/useUserQuery';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';

export type UseRolePermissionOptions = {
  ircId?: ID;
};

export type UseRolePermissionReturn = {
  checkPermission: (_roles: RoleType[]) => boolean;
  role: RoleType;
  isSuperAdmin: boolean;
};

const _ROLES = __IRC_ROLES__
  .concat(__ADDITIONAL_IRC_ROLES__)
  .map((role) => role.value);

export const useRolePermission = (
  options?: UseRolePermissionOptions,
): UseRolePermissionReturn => {
  const userData = useUserQuery();
  const allIrcs = useSelector((state: RootState) => state.irc.myIrcs);
  const isSuperAdmin = userData?.data?.data?.is_superuser || false;
  const role =
    (isSuperAdmin
      ? 'super_admin'
      : allIrcs.find((irc) => String(irc?.irc?.id) === String(options?.ircId))
          ?.role) || 'researcher';
  const checkPermission = useCallback(
    (_roles: RoleType[]) => {
      if (_roles.includes(role as RoleType)) return true;
      return false;
    },
    [role],
  );
  return { checkPermission, role, isSuperAdmin };
};
