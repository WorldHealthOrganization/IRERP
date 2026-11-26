import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import { IProtocol } from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Box,
  Checkbox,
  Divider,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import {
  IconExternalLink,
  IconFileDescription,
  IconInfoCircle,
} from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { Link } from 'react-router-dom';
import { MeetingFormValues } from '../../meeting.interface';
import SelectMeetingCandidates from './selectMeetingCandidates';

interface ISelectProtocols {
  form: UseFormReturnType<MeetingFormValues>;
  id: ID;
  type: 'meeting' | 'visit';
}

// Board meetings group the marked protocols by category and list the expedited approvals;
// visits keep a single list.
export default function SelectProtocolsReview({
  form,
  id,
  type,
}: ISelectProtocols) {
  if (type === 'meeting') {
    return <SelectMeetingCandidates form={form} id={id} />;
  }
  return <SelectVisitProtocols form={form} id={id} type={type} />;
}

function SelectVisitProtocols({ form, id, type }: ISelectProtocols) {
  const queryParams =
    type === 'meeting'
      ? `irc=${id}&is_marked_for_meeting=true`
      : `irc=${id}&is_marked_for_visit=true`;

  const protocolsData = useFetch<'get', IListReponse<IProtocol>>(
    `/protocols/about`,
    'get',
    { enabled: !!id },
    queryParams,
  );

  const results = protocolsData?.data?.data?.results ?? [];

  return (
    <>
      <Group gap="xs">
        <Text fz="body_s" fw={500}>
          Select protocols for review
        </Text>
        <Badge bg="gray.1" c="gray.7" radius="xs">
          {form.getValues()?.protocols?.length} selected
        </Badge>
      </Group>

      <Paper
        bg="gray.0"
        radius="lg"
        p={0}
        style={{
          overflow: 'hidden',
          border: '1px solid var(--mantine-color-gray-2)',
        }}
      >
        {results.length > 0 ? (
          <Checkbox.Group
            {...form.getInputProps('protocols')}
            defaultValue={results.map((protocol) => String(protocol.id))}
          >
            <Stack gap={0}>
              {results.map((item, index) => (
                <Box key={item.id}>
                  {/* Protocol row */}
                  <Group px="sm" py="xs" gap="sm" align="stretch" wrap="nowrap">
                    {/* Checkbox */}
                    <Checkbox
                      value={String(item.id)}
                      style={{ alignSelf: 'center', flexShrink: 0 }}
                    />

                    <Divider orientation="vertical" />

                    {/* Protocol ID column */}
                    <Box style={{ flexShrink: 0, minWidth: 0 }} pr="sm">
                      <Text
                        fz="caption_l"
                        c="dimmed"
                        fw={500}
                        tt="uppercase"
                        style={{ letterSpacing: '0.04em' }}
                        mb={rem(3)}
                      >
                        Protocol ID
                      </Text>
                      <Link
                        to={getProtocolViewRoute({
                          id: String(item.id),
                          status: item.status,
                          step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
                        })}
                        style={{ textDecoration: 'none' }}
                      >
                        <Group gap={rem(4)} align="center">
                          <Badge
                            variant="light"
                            color="blue"
                            size="sm"
                            radius="sm"
                            tt="none"
                            fw={600}
                          >
                            {item.protocol_num}
                          </Badge>
                          <IconExternalLink
                            size={12}
                            style={{ color: 'var(--mantine-color-blue-5)' }}
                          />
                        </Group>
                      </Link>
                    </Box>

                    <Divider orientation="vertical" />

                    {/* Public Title column */}
                    <Box style={{ flex: 1, minWidth: 0 }} pl="sm">
                      <Text
                        fz="caption_l"
                        c="dimmed"
                        fw={500}
                        tt="uppercase"
                        style={{ letterSpacing: '0.04em' }}
                        mb={rem(3)}
                      >
                        Public Title
                      </Text>
                      <Text
                        fz="caption_l"
                        fw={500}
                        c="dark.7"
                        lineClamp={1}
                        title={item.public_title}
                      >
                        {item.public_title || '—'}
                      </Text>
                    </Box>
                  </Group>

                  {index < results.length - 1 && <Divider color="gray.2" />}
                </Box>
              ))}
            </Stack>
          </Checkbox.Group>
        ) : (
          <Group justify="center" py="xl" gap="xs">
            <ThemeIcon size={32} radius="xl" variant="light" color="gray">
              <IconFileDescription size={16} />
            </ThemeIcon>
            <Text fz="caption_l" c="dimmed">
              No protocols available for review
            </Text>
          </Group>
        )}
      </Paper>
      {isEmptyArray(results) && !!form.errors.protocols && (
        <Group justify="flex-start" gap="xs">
          <IconInfoCircle size={16} color="var(--mantine-color-red-5)" />
          <Text c="red" size="caption_m">
            {form.errors.protocols}
          </Text>
        </Group>
      )}
    </>
  );
}
