import MemberValidationSkeleton from '@components/Loader/member/memberValidationSkeleton';
import MemberShipValidations from '@components/membershipValidations';
import useIrc from '@hooks/useIrc';
import { Box, rem, useMantineTheme } from '@mantine/core';
import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import IrcMembershipTable from './ircMembershipTable';
import Organogram from './Organogram';

const IrcMember = () => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const loading = ircDetails?.isLoading;
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.size === 0)
      setSearchParams((prev) => ({
        ...prev,
        status: 'active',
        irc: id,
        sort_by: 'role',
        order: 'asc',
      }));
  }, [searchParams.size]);

  return (
    <Box bg="white" mt={rem(20)} style={{ borderRadius: theme.radius.lg }}>
      {loading ? (
        <MemberValidationSkeleton />
      ) : (
        <>
          <MemberShipValidations id={id as ID} />
          <IrcMembershipTable id={id as ID} />
          {ircDetails?.data?.data?.institute_organogram && <Organogram />}
        </>
      )}
    </Box>
  );
};

export default IrcMember;
