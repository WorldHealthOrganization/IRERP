import useIrc from '@hooks/useIrc';
import {
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  List,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconBolt, IconInfoCircle } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import PhysicalVisitModal from '../../physicalVisit/PhysicalVisitModal';

const PhysicalVisitMendatory = () => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  return (
    <>
      <Card
        bg={'orange.0'}
        radius={'lg'}
        p={'xs'}
        style={{
          border: `1px solid ${theme.colors.orange[7]}`,
        }}
        mb={rem(16)}
      >
        <Text mb={rem(8)} fw={500} c={theme.colors.orange[10]} size="caption_l">
          Action Required
        </Text>
        <Card bg={'orange.1'} radius={'md'} p={rem(16)} shadow="none">
          <Flex direction={'row'} justify="space-between">
            <Stack gap={rem(4)}>
              <Text fw={500} size="caption_l">
                Physical Visit is Mandatory
              </Text>
              <Text fw={400} fz="body_s" c={'gray'}>
                A physical visit must be conducted before this submission can
                proceed.
                <br />
                Super Admins are required to schedule and complete the visit to
                verify compliance and eligibility.
              </Text>
              <Text fw={400} fz="body_s" c={'gray'}></Text>
              <Flex gap={2}>
                <IconInfoCircle size={24} color="gray" />
                <List
                  fz="caption_l"
                  c="dimmed"
                  listStyleType="disc"
                  fs="italic"
                  withPadding
                >
                  <List.Item fs={'caption_m'} fw={400}>
                    Once the visit is marked as done, the submission can move to
                    the next review stage.
                  </List.Item>
                  <List.Item fs={'caption_m'} fw={400}>
                    For transparency, all visits will be logged under the
                    "Physical Visits" tab.
                  </List.Item>
                </List>
              </Flex>
            </Stack>
            <Badge
              variant="default"
              bg={'orange.2'}
              leftSection={
                <IconBolt size={14} color={theme.colors.orange[10]} />
              }
              size="sm"
              style={{ minWidth: '140px' }}
              c={theme.colors.orange[10]}
            >
              System-Flagged
            </Badge>
          </Flex>
          <Divider my={rem(8)} />
          <Button
            w="fit-content"
            fs={'caption_l'}
            fw={500}
            size="sm"
            onClick={() =>
              modals.open({
                modalId: 'physical-visit',
                size: 'md',
                children: <PhysicalVisitModal />,
                centered: true,
                padding: 0,
                withCloseButton: false,
              })
            }
            disabled={ircData?.data?.data?.marked_for_physical_visit}
            style={{
              cursor: ircData?.data?.data?.marked_for_physical_visit
                ? 'not-allowed'
                : 'pointer',
            }}
          >
            Schedule Physical Visit
          </Button>
        </Card>
      </Card>
    </>
  );
};

export default PhysicalVisitMendatory;
