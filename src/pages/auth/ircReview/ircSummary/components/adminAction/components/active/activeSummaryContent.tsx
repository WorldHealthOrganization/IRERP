import { IListReponse } from '@/interface/api.interface';
import { IRCExpiringTenure } from '@/interface/irc.interface';
import { RootState } from '@/redux/store';
import useFetch from '@hooks/useFetch';
import { Stack } from '@mantine/core';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import AdminRenewalSummaryComponent from './renewal';
import RenewalNotice from './renewalNotice';
import TenureExpiryNotice from './tenureExpiryNotice';

export default function ActiveSummaryContent() {
  const { id } = useParams();
  const myActiveIrc = useSelector((state: RootState) => state.irc.myActiveIrc);
  const profile = useSelector((state: RootState) => state.user.profile);
  const expiringTenuresData = useFetch<'get', IListReponse<IRCExpiringTenure>>(
    `/irc/members/expiring-tenures/`,
    'get',
    {},
    `irc=${id}`,
  );
  const myTenure = expiringTenuresData?.data?.data?.results?.find(
    (item) => String(item?.profile?.id) === String(profile?.id),
  );

  return (
    <Stack gap="md" mb="xs">
      <TenureExpiryNotice tenure={myTenure} />
      {myActiveIrc?.under_renewal ? (
        <AdminRenewalSummaryComponent />
      ) : (
        <RenewalNotice />
      )}
    </Stack>
  );
}
