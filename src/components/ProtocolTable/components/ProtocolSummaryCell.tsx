import { Anchor, Badge, Group, rem, Stack, Text } from '@mantine/core';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import HoverText from './HoverText';

/** The protocol fields the cell shows; tables leave out what they don't have */
export interface IProtocolSummary {
  protocol_num?: string | null;
  protocol_type?: string | null;
  /** Comma separated, e.g. "New Submission" or "Progress Report, SAE Report" */
  submission_type?: string | null;
}

/**
 * Protocol column of the protocol tables: the ID with its submission type
 * tag, then the title (when given) and the protocol type.
 */
export default function ProtocolSummaryCell({
  protocol,
  onOpen,
  link,
  tags,
  title,
}: {
  protocol: IProtocolSummary;
  /** The protocol title, on its own line (full text on hover) */
  title?: string | null;
  /** Opens the protocol from the ID */
  onOpen?: () => void;
  /** Or a link on the ID */
  link?: { to: string; state?: unknown; testId?: string };
  /** Extra tags after the submission type, e.g. Clinical Trial */
  tags?: ReactNode;
}) {
  const submissionTypes = (protocol.submission_type ?? '')
    .split(',')
    .map((type) => type.trim())
    .filter(Boolean);
  const protocolNum = protocol.protocol_num || '-';

  return (
    <Stack gap={2} miw={rem(220)} maw={rem(340)} data-testid="protocol-summary">
      {/* ID with the submission type tag beside it */}
      <Group gap={6} wrap="nowrap">
        {link ? (
          <Anchor
            component={Link}
            to={link.to}
            state={link.state}
            fz="caption_l"
            fw={600}
            data-testid={link.testId}
          >
            {protocolNum}
          </Anchor>
        ) : (
          <Text
            fz="caption_l"
            fw={600}
            c={onOpen ? 'blue' : 'black'}
            style={onOpen ? { cursor: 'pointer' } : undefined}
            onClick={onOpen}
          >
            {protocolNum}
          </Text>
        )}
        {submissionTypes.map((type) => (
          <Badge
            key={type}
            size="xs"
            radius="sm"
            tt="none"
            fw={500}
            c="blue.8"
            bg="blue.1"
            px={6}
            style={{ flexShrink: 0 }}
          >
            {type}
          </Badge>
        ))}
        {tags}
      </Group>
      {title !== undefined && (
        <HoverText text={title} lines={1} maw={320} fw={500} c="gray.9" />
      )}
      {protocol.protocol_type && (
        <Text fz="xs" c="dimmed" lh={1.3}>
          {protocol.protocol_type}
        </Text>
      )}
    </Stack>
  );
}
