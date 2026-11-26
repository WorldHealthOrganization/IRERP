import { IResponse } from '@/interface/api.interface';
import { IRCCanExtendTenureResponse } from '@/interface/irc.interface';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import dayjs from 'dayjs';
import TenureExpiryAlertBox from './tenureExpiryAlertBox';

const SELF_MANAGED_ROLES = ['admin', 'secretary_admin'];

export default function TenureExpiryAlert() {
  const userData = useUserQuery();
  const tenureData = useFetch<'get', IResponse<IRCCanExtendTenureResponse>>(
    `/profiles/${userData?.data?.data?.id}/can-extend-tenure/`,
    'get',
    {
      enabled: !!userData?.data?.data?.id,
    },
  );
  const tenure = tenureData?.data?.data?.memberships?.[0];

  const isExpired =
    !!tenure?.appointment_date_end &&
    dayjs(tenure.appointment_date_end).isBefore(dayjs(), 'day');

  const canSelfManage = SELF_MANAGED_ROLES.includes(tenure?.role ?? '');

  if (!tenure || !isExpired || !canSelfManage || !tenure.can_extend_tenure) {
    return null;
  }

  return <TenureExpiryAlertBox tenure={tenure} />;
}
