import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import FormElements from '@components/Form/Elements';
import {
  Badge,
  Box,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IconExternalLink, IconFileDescription } from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { Link } from 'react-router-dom';
import {
  MEETING_DECISION_OPTIONS,
  MeetingDetailsResponse,
  MeetingProtocolFeedback,
} from '../../meeting.interface';
import ExpeditedReportFile from '../../components/expeditedReportFile';
import {
  MeetingDetailsEmpty,
  MeetingDetailsSection,
} from './meetingDetailsSection';

type TProtocolsReviewProps = {
  meetingId: ID;
  protocols: MeetingDetailsResponse['protocols'];
  expeditedApproved?: MeetingDetailsResponse['expedited_approved_protocols'];
  isEditable: boolean;
  form: UseFormReturnType<MeetingProtocolFeedback>;
};

function MicroLabel({ children }: { children: string }) {
  return (
    <Text
      fz="caption_m"
      c="dimmed"
      fw={500}
      tt="uppercase"
      style={{ letterSpacing: '0.04em' }}
      mb={4}
    >
      {children}
    </Text>
  );
}

export default function MeetingProtocolsReview({
  meetingId,
  protocols,
  expeditedApproved,
  isEditable,
  form,
}: TProtocolsReviewProps) {
  const hasProtocols = Boolean(protocols?.length);

  return (
    <MeetingDetailsSection
      icon={<IconFileDescription size={16} />}
      title="Protocols for Review"
      description={
        isEditable
          ? 'Record a decision for every protocol before completing the meeting'
          : 'Decisions recorded for this meeting'
      }
      bordered={false}
      action={
        hasProtocols ? (
          <Badge variant="light" color="blue" size="sm">
            {protocols.length}
          </Badge>
        ) : null
      }
    >
      {hasProtocols ? (
        <Paper withBorder radius="lg" p={0} style={{ overflow: 'hidden' }}>
          {protocols.map((entry, index) => {
            const { protocol: detail } = entry;
            const isLast = index === protocols.length - 1;

            return (
              <Box key={detail?.id ?? index}>
                <Group
                  px="sm"
                  py="sm"
                  gap="sm"
                  align="flex-start"
                  wrap="nowrap"
                >
                  <Box style={{ flexShrink: 0 }}>
                    <MicroLabel>Protocol</MicroLabel>
                    <Link
                      to={getProtocolViewRoute({
                        id: entry?.protocol_id as string,
                        status: detail?.status,
                        step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
                      })}
                      style={{ textDecoration: 'none' }}
                    >
                      <Group gap={4} wrap="nowrap">
                        <Badge
                          variant="light"
                          color="blue"
                          size="sm"
                          radius="sm"
                          tt="none"
                          fw={600}
                        >
                          {detail?.protocol_num ?? '—'}
                        </Badge>
                        <IconExternalLink
                          size={12}
                          style={{ color: 'var(--mantine-color-blue-5)' }}
                        />
                      </Group>
                    </Link>
                  </Box>

                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <MicroLabel>Public Title</MicroLabel>
                    <Text
                      fz="caption_l"
                      fw={500}
                      c="dark.7"
                      lineClamp={2}
                      title={detail?.public_title}
                    >
                      {detail?.public_title || '—'}
                    </Text>
                    {entry?.reason && (
                      <Text fz="caption_m" c="dimmed" mt={2}>
                        Reason: {entry.reason}
                      </Text>
                    )}
                  </Box>
                  {entry?.category === 'previously_approved' && (
                    <Badge variant="light" color="gray" size="sm" tt="none">
                      Previously approved
                    </Badge>
                  )}
                </Group>

                {isEditable ? (
                  <Stack gap="xs" px="sm" pb="sm">
                    <FormElements
                      type="select"
                      label="Decision"
                      placeholder="Select the board's decision"
                      required
                      data={MEETING_DECISION_OPTIONS}
                      {...form.getInputProps(`protocols.${index}.decision`)}
                    />
                    <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xs">
                      <Textarea
                        label="Technical issues"
                        placeholder="Issues raised on the study design, methods…"
                        autosize
                        minRows={2}
                        {...form.getInputProps(
                          `protocols.${index}.technical_issues`,
                        )}
                      />
                      <Textarea
                        label="Ethical issues"
                        placeholder="Ethical issues raised…"
                        autosize
                        minRows={2}
                        {...form.getInputProps(
                          `protocols.${index}.ethical_issues`,
                        )}
                      />
                      <Textarea
                        label="Informed consent"
                        placeholder="Changes needed in the consent form…"
                        autosize
                        minRows={2}
                        {...form.getInputProps(
                          `protocols.${index}.informed_consent_issues`,
                        )}
                      />
                    </SimpleGrid>
                    <Textarea
                      label="Remarks"
                      placeholder="Discussion or other remarks (optional)…"
                      autosize
                      minRows={1}
                      {...form.getInputProps(
                        `protocols.${index}.meeting_decision`,
                      )}
                    />
                  </Stack>
                ) : entry?.decision || entry?.meeting_decision ? (
                  <Box px="sm" pb="sm">
                    <Paper
                      p="xs"
                      bg="blue.0"
                      style={{
                        borderLeft: '3px solid var(--mantine-color-blue-4)',
                        borderRadius:
                          '0 var(--mantine-radius-sm) var(--mantine-radius-sm) 0',
                      }}
                    >
                      {entry?.decision && (
                        <Text fz="caption_l" fw={600} c="dark.7">
                          Decision:{' '}
                          {MEETING_DECISION_OPTIONS.find(
                            (option) => option.value === entry.decision,
                          )?.label ?? entry.decision}
                        </Text>
                      )}
                      {[
                        ['Technical issues', entry?.technical_issues],
                        ['Ethical issues', entry?.ethical_issues],
                        ['Informed consent', entry?.informed_consent_issues],
                        ['Remarks', entry?.meeting_decision],
                      ]
                        .filter(([, value]) => !!value)
                        .map(([label, value]) => (
                          <Box key={label} mt={4}>
                            <MicroLabel>{label as string}</MicroLabel>
                            <Text
                              fz="caption_l"
                              c="dark.6"
                              style={{ whiteSpace: 'pre-wrap' }}
                            >
                              {value}
                            </Text>
                          </Box>
                        ))}
                    </Paper>
                  </Box>
                ) : null}

                {!isLast && <Divider color="gray.2" />}
              </Box>
            );
          })}
        </Paper>
      ) : (
        <Paper withBorder radius="lg" p={0}>
          <MeetingDetailsEmpty
            icon={<IconFileDescription size={18} />}
            message="No protocols assigned to this meeting"
            hint="Protocols added to this meeting will appear here for review."
          />
        </Paper>
      )}
      {expeditedApproved && (
        <Box mt="md">
          <ExpeditedReportFile
            url={`protocols/meetings/${meetingId}/expedited-report/`}
            count={expeditedApproved.length}
          />
        </Box>
      )}
    </MeetingDetailsSection>
  );
}
