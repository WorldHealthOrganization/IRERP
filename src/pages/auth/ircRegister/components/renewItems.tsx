import { ActionIcon, Card, Flex, rem, Stack, Text } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

const RenewItems = () => {
  const renewalItems = [
    {
      title: 'Commitment Letter',
      content: 'Upload updated letter signed by the head of institution.',
    },
    {
      title: 'Proof of Payment',
      content: 'Upload receipt for IRC renewal fee.',
    },
  ];
  return (
    <>
      <>
        <Card
          radius="xl"
          bg={'orange.0'}
          p={'xs'}
          style={{
            border: '1px solid var(--mantine-color-orange-7)',
          }}
        >
          <Text size="caption_l" c={'orange.10'} fw={500} mb={'sm'}>
            Items Required for Renewal
          </Text>
          <Stack align="start" gap={'xs'}>
            {renewalItems?.map((item, index) => (
              <Card key={index} w={'100%'} bg="white" radius="xl" p="xs">
                <Flex justify="space-between">
                  <Stack gap={rem(4)}>
                    <Text size="caption_m" fw={500}>
                      {item?.title}
                    </Text>
                    <Text size="caption_l" fw={400} c="gray">
                      {item?.content}
                    </Text>
                  </Stack>
                  <ActionIcon
                    size="sm"
                    bg="gray.1"
                    component={Link}
                    to={'/irc/renew/supporting-documents'}
                  >
                    <IconChevronRight size={16} />
                  </ActionIcon>
                </Flex>
              </Card>
            ))}
          </Stack>
        </Card>
      </>
    </>
  );
};

export default RenewItems;
