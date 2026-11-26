import { ContactPerson } from '@/validations/irc.validation';
import useIrc from '@hooks/useIrc';
import { Flex, rem, Stack, Text } from '@mantine/core';
import { prettyJoin } from '@utils/stringUtils';
import { useParams } from 'react-router-dom';
export default function ContactPersonFields() {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const contactPerson = ircDetails?.data?.data?.contact_person as
    ContactPerson | undefined;

  return (
    <Stack maw="full" className="overflow-x-auto">
      {[
        {
          label: 'Full name',
          value: contactPerson
            ? prettyJoin(
                contactPerson?.first_name as string,
                contactPerson?.middle_name as string,
                contactPerson?.last_name,
              )
            : '-',
        },
        {
          label: 'Designation',
          value: contactPerson?.honorific || '-',
        },
        {
          label: 'Email',
          value: contactPerson?.email || '-',
        },
        {
          label: 'Phone',
          value: contactPerson?.phone?.replace('-', ' ') || '-',
        },
      ].map(({ label, value }, i) => (
        <Flex direction="column" key={i} gap={rem(0)} miw={0} wrap="wrap">
          <Text
            fw={500}
            fz="caption_l"
            w="100%"
            miw={0}
            style={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }}
          >
            {label}
          </Text>
          <Text
            c="dimmed"
            fz="body_s"
            w="100%"
            miw={0}
            style={{
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
            }}
          >
            {value}
          </Text>
        </Flex>
      ))}
    </Stack>
  );
}
