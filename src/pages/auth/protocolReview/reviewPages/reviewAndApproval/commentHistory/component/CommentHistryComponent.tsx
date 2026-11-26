import {
  Avatar,
  Badge,
  Card,
  Collapse,
  Divider,
  Grid,
  Group,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import {
  IconCalendar,
  IconChevronCompactDown,
  IconChevronCompactUp,
} from '@tabler/icons-react';
import { useState } from 'react';

type CommentDetail = {
  label: string;
  value: string;
};

type CommentItem = {
  date: string;
  user: string;
  role: string;
  status: string;
  title: string;
  overall: string;
  comment: string;
  details?: {
    section: string;
    fields: CommentDetail[];
  };
};
const commentsData: CommentItem[] = [
  {
    date: '2025/01/17',
    user: 'Pramisha',
    role: 'Lead Secretary',
    status: 'Requested for Revision',
    title: 'Protocol submitter to Member Secretary after revision:',
    overall: 'Overall Comments:',
    comment:
      'The submitter revised and uploaded a revised version of the protocol addressing all flagged comments.',
  },
  {
    date: '2025/01/17',
    user: 'Ashmita',
    role: 'Reviewer',
    status: 'Requested for Revision',
    title: 'Protocol forwarded to Submitter for revision:',
    overall: 'Overall Comments:',
    comment:
      '3 follow-up items flagged for revision and forwarded to Submitter for review and updates to ensure completeness.',
    details: {
      section: 'About Research',
      fields: [
        {
          label: 'Proposal Summary',
          value:
            'Please elaborate on the primary objective in measurable terms.',
        },
        {
          label: 'Secondary Identifying Numbers',
          value:
            'After thorough review of all submitted documentation and stakeholder feedback, this protocol demonstrates exceptional quality and adherence to institutional standards. The methodology is sound, ethical considerations are appropriately addressed, and all regulatory requirements have been satisfied.',
        },
      ],
    },
  },
];

export default function CommentHistoryComponent() {
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);

  return (
    <Card p={'md'}>
      <Text fz="body_m" fw={500}>
        Comment History
      </Text>
      <Divider my="md" />
      <Timeline active={-1} bulletSize={20} lineWidth={2}>
        {commentsData.map((item, index) => (
          <Timeline.Item
            key={index}
            bullet={<IconCalendar size={16} color="gray" />}
          >
            <Grid align="flex-start">
              <Grid.Col span="content" py={0} pl={0} pt={5}>
                <Text fw={500} size="caption_m" c="dimmed">
                  {item.date}
                </Text>
              </Grid.Col>
              <Grid.Col span="auto" py={0}>
                <Group mb="xs" align="center" justify="flex-start" gap={10}>
                  <Avatar size="sm" radius="xl" src="" />
                  <Text c={'dimmed'} size="caption_l">
                    {item.user} ({item.role})
                  </Text>
                  <Badge
                    color="gray.1"
                    variant="filled"
                    radius="sm"
                    tt={'none'}
                  >
                    <Text c={'gray.8'} size="caption_m">
                      {item.status}
                    </Text>
                  </Badge>
                </Group>

                <Card bg={'gray.0'} radius="md" p="md">
                  <Stack gap={5}>
                    <Text size="caption_l" c={'gray.10'}>
                      {item.title}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {item.overall}
                    </Text>
                    <Text size="sm" c={'dimmed'}>
                      “{item.comment}”
                    </Text>
                  </Stack>
                  {/* details */}
                  {item.details && (
                    <>
                      <Divider my="xs" />
                      <Group
                        gap={5}
                        mt="sm"
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          setOpenedIndex(openedIndex === index ? null : index)
                        }
                      >
                        <Text size="sm" c="#4778F5">
                          {openedIndex === index
                            ? 'Collapse details'
                            : 'Show more details'}
                        </Text>
                        {openedIndex === index ? (
                          <IconChevronCompactUp size={20} color="gray" />
                        ) : (
                          <IconChevronCompactDown size={20} color="gray" />
                        )}
                      </Group>

                      <Collapse in={openedIndex === index}>
                        <Card
                          withBorder
                          radius="md"
                          p="sm"
                          mt="sm"
                          bg="orange.0"
                        >
                          <Text fw={600} size="sm" mb={4}>
                            {item.details.section}
                          </Text>
                          <Stack gap="xs">
                            {item.details.fields.map((field, fIndex) => (
                              <div key={fIndex}>
                                <Text fw={500} size="sm">
                                  {field.label}
                                </Text>
                                <Text size="sm" c="dimmed">
                                  {field.value}
                                </Text>
                              </div>
                            ))}
                          </Stack>
                        </Card>
                      </Collapse>
                    </>
                  )}
                </Card>
              </Grid.Col>
            </Grid>
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
}
