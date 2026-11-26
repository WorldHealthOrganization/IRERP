import useIrc from '@hooks/useIrc';
import { Text } from '@mantine/core';
import { prettyJoinWithComma } from '@utils/stringUtils';
import { useParams } from 'react-router-dom';

const AddressFields = () => {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  return (
    <>
      <Text c="dimmed" fz="body_s" fw={400}>
        {ircDetails?.data?.data?.address
          ? prettyJoinWithComma(
              ircDetails?.data?.data?.address?.country as string,
              ircDetails?.data?.data?.address?.state as string,
              ircDetails?.data?.data?.address?.city as string,
              ircDetails?.data?.data?.address?.street_address as string,
              ircDetails?.data?.data?.room_no as string,
            )
          : '-'}
      </Text>
    </>
  );
};

export default AddressFields;
