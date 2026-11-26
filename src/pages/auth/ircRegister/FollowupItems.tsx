import { RootState } from '@/redux/store';
import { ActionIcon, Card, Flex, Stack, Text } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import useFollowUps from '../ircReview/hooks/useFollowUps';

const FollowupItems = () => {
  const navigate = useNavigate();
  const { type } = useParams();
  const { draftIrcData, pendingApprovalIrc, myActiveIrc } = useSelector(
    (state: RootState) => state.irc,
  );
  const irc =
    type === 'update' ? myActiveIrc : draftIrcData || pendingApprovalIrc;
  const { pendingFollowUps } = useFollowUps({
    irc: irc?.id as ID,
    isSuperAdmin: false,
    isRenewal: irc?.under_renewal,
  });

  return (
    <Card
      radius="xl"
      bg={'orange.0'}
      p={'xs'}
      style={{
        border: '1px solid var(--mantine-color-orange-7)',
      }}
    >
      <Text size="caption_l" c={'orange.10'} fw={500} mb={'sm'}>
        Items requiring your attention
      </Text>
      <Stack align="start" gap={'xs'}>
        {pendingFollowUps?.map((item, index) => (
          <Card
            key={index}
            w={'100%'}
            bg="white"
            radius="xl"
            p="xs"
            className="overflow-x-hidden"
          >
            <Flex justify="space-between">
              <Text size="caption_m" fw={500}>
                {item?.is_section
                  ? normalizeSnakeCase(item?.section as string)
                  : normalizeSnakeCase(
                      item?.fields?.[0]?.field_title as string,
                    )}
              </Text>
              <ActionIcon
                size="sm"
                bg="gray.1"
                onClick={() =>
                  navigate(`/irc/${type}/${item?.fields?.[0]?.form_group}`)
                }
              >
                <IconChevronRight size={16} />
              </ActionIcon>
            </Flex>
            <Text
              // truncate
              // lineClamp={2}
              size="caption_l"
              w={'100%'}
              style={{
                textWrap: 'wrap',
                overflowWrap: 'break-word',
                wordBreak: 'break-word',
              }}
              fw={400}
              c="gray"
            >
              {item?.content}
            </Text>
          </Card>
        ))}
      </Stack>
    </Card>
  );
};

export default FollowupItems;
