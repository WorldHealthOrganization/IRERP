import { formatInstitutionName } from '@utils/irc.utils';
import {
  IRegistryContact,
  IResearchRegistry,
} from '@/interface/protocol.interface';
import { initials } from '@components/ProtocolTable/components/ReviewProgressCell';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import {
  Anchor,
  Avatar,
  Badge,
  Box,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import {
  IconCheck,
  IconMail,
  IconMapPin,
  IconPhone,
} from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import React from 'react';
import {
  Field,
  FieldGrid,
  SoftCard,
  SubTitle,
  TagList,
  hasValue,
} from './registry.utils';

/*
 * The WHO Trial Registration Data Set (TRDS 1.3.1), grouped into sections.
 * Each section has a `has*` check so sections without data are left out.
 */

type TProps = { protocol: IResearchRegistry };

const readable = (value?: string | null) =>
  hasValue(value) ? normalizeSnakeCase(String(value)) : null;

const AVATAR_COLORS = ['blue', 'purple', 'teal', 'orange', 'green', 'cyan'];

function ContactLines({
  email,
  phone,
  address,
}: {
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}) {
  if (!email && !phone && !address) return null;
  return (
    <Stack gap={2}>
      {email && (
        <Anchor
          href={`mailto:${email}`}
          fz="caption_m"
          c="blue.7"
          style={{ wordBreak: 'break-all' }}
        >
          <Group gap={4} wrap="nowrap">
            <IconMail size={13} />
            {email}
          </Group>
        </Anchor>
      )}
      {phone && (
        <Anchor href={`tel:${phone}`} fz="caption_m" c="gray.7">
          <Group gap={4} wrap="nowrap">
            <IconPhone size={13} />
            {phone}
          </Group>
        </Anchor>
      )}
      {address && (
        <Group gap={4} wrap="nowrap" align="flex-start">
          <IconMapPin
            size={13}
            color="var(--mantine-color-gray-6)"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <Text fz="caption_m" c="gray.7">
            {address}
          </Text>
        </Group>
      )}
    </Stack>
  );
}

/** One published contact: name, affiliation, email, phone, postal address */
function ContactCard({
  contact,
  index,
}: {
  contact: IRegistryContact;
  index: number;
}) {
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const affiliation = (contact.affiliation ?? [])
    .map((item) =>
      [
        item.designation,
        item.department,
        formatInstitutionName(item.institution_name, item.district),
      ]
        .filter(Boolean)
        .join(', '),
    )
    .filter(Boolean)
    .join(' · ');
  return (
    <Paper p="sm" radius="md" withBorder data-testid="registry-contact">
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <Avatar
          size={40}
          radius="xl"
          fz={13}
          fw={600}
          styles={{
            placeholder: {
              background: `var(--mantine-color-${color}-1)`,
              color: `var(--mantine-color-${color}-8)`,
            },
          }}
        >
          {initials(contact.fullname || '-')}
        </Avatar>
        <Stack gap={4} style={{ minWidth: 0 }}>
          <Box>
            <Text fz="caption_l" fw={600} c="black">
              {contact.fullname}
            </Text>
            {affiliation && (
              <Text fz="caption_m" c="dimmed">
                {affiliation}
              </Text>
            )}
          </Box>
          <ContactLines
            email={contact.email}
            phone={contact.phone}
            address={contact.address}
          />
        </Stack>
      </Group>
    </Paper>
  );
}

function ContactGroup({
  title,
  contacts,
}: {
  title: string;
  contacts?: IRegistryContact[];
}) {
  const list = (contacts ?? []).filter((item) => hasValue(item.fullname));
  if (!list.length) return null;
  return (
    <Stack gap="xs">
      <SubTitle>{title}</SubTitle>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        {list.map((contact, index) => (
          <ContactCard
            key={`${contact.fullname}-${index}`}
            contact={contact}
            index={index}
          />
        ))}
      </SimpleGrid>
    </Stack>
  );
}

// ─── Registration: TRDS 1-3 ─────────────────────────────────────────────

export const hasRegistration = () => true;

export const RegistrationSection: React.FC<TProps> = ({ protocol }) => {
  const { brandingData } = useAppBrandingData();
  const secondaryIds = (protocol.secondary_ids ?? [])
    .map((item) =>
      [item.issuing_authority, item.number].filter(Boolean).join(': '),
    )
    .filter(Boolean);
  return (
    <FieldGrid>
      <Field
        label="Primary registry"
        value={brandingData?.portal_name || 'Research Registry'}
      />
      <Field label="Registration number" value={protocol.registry_number} />
      <Field
        label="Date of registration"
        value={formatDate(protocol.registration_date) || null}
      />
      <Field
        label="Secondary identifying numbers"
        value={secondaryIds.join(', ')}
      />
    </FieldGrid>
  );
};

// ─── Funding & sponsors: TRDS 4-6 ───────────────────────────────────────

export const hasFunding = ({ funding }: IResearchRegistry) =>
  hasValue([
    funding?.source_of_support,
    funding?.primary_sponsor,
    funding?.secondary_sponsors,
  ]);

export const FundingSection: React.FC<TProps> = ({ protocol }) => {
  const funding = protocol.funding;
  const sponsor = (item?: { name: string; address?: string | null } | null) =>
    item ? [item.name, item.address].filter(Boolean).join(' — ') : null;
  return (
    <FieldGrid>
      <Field
        label="Source of monetary or material support"
        value={funding?.source_of_support}
      />
      <Field
        label="Primary sponsor"
        value={sponsor(funding?.primary_sponsor)}
      />
      <Field
        label="Secondary sponsors"
        value={(funding?.secondary_sponsors ?? [])
          .map(sponsor)
          .filter(Boolean)
          .join('; ')}
      />
    </FieldGrid>
  );
};

// ─── Contacts: TRDS 7, 8 ────────────────────────────────────────────────

export const hasContacts = ({ contacts }: IResearchRegistry) =>
  hasValue([
    contacts?.public,
    contacts?.scientific,
    contacts?.principal_investigators,
  ]);

export const ContactsSection: React.FC<TProps> = ({ protocol }) => (
  <Stack gap="lg">
    <ContactGroup
      title="Contact for public queries"
      contacts={protocol.contacts?.public}
    />
    <ContactGroup
      title="Contact for scientific queries"
      contacts={protocol.contacts?.scientific}
    />
    <ContactGroup
      title="Principal investigator"
      contacts={protocol.contacts?.principal_investigators}
    />
  </Stack>
);

// ─── The study: TRDS 11-13, 15 ──────────────────────────────────────────

export const hasStudy = (protocol: IResearchRegistry) =>
  hasValue([
    protocol.countries_of_recruitment,
    protocol.health_conditions,
    protocol.intervention_details,
    protocol.protocol_type,
    protocol.study_design,
  ]);

export const StudySection: React.FC<TProps> = ({ protocol }) => {
  const intervention = protocol.intervention_details;
  return (
    <Stack gap="lg">
      <FieldGrid>
        <Field
          label="Countries of recruitment"
          value={
            <TagList items={protocol.countries_of_recruitment} color="blue" />
          }
        />
        <Field
          label="Health conditions or problems studied"
          value={<TagList items={protocol.health_conditions} color="purple" />}
        />
      </FieldGrid>

      <Stack gap="sm">
        <SubTitle>Study type</SubTitle>
        <FieldGrid>
          <Field label="Type of study" value={protocol.protocol_type} />
          <Field label="Study design" value={readable(protocol.study_design)} />
          <Field label="Purpose" value={protocol.purpose_of_study} />
          <Field label="Phase" value={readable(protocol.trial_phase)} />
          <Field label="Masking" value={readable(protocol.masking)} />
          <Field
            label="Allocation concealment"
            value={readable(protocol.allocation_concealment)}
          />
          <Field
            label="Sequence generation"
            value={readable(protocol.sequence_generator)}
          />
        </FieldGrid>
      </Stack>

      {hasValue(intervention) && (
        <Stack gap="xs">
          <SubTitle>Interventions</SubTitle>
          <SoftCard>
            <FieldGrid>
              <Field label="Intervention" value={intervention?.name} />
              <Field label="Description" value={intervention?.description} />
              <Field
                label="Control arm"
                value={intervention?.control_arm_description}
              />
            </FieldGrid>
          </SoftCard>
        </Stack>
      )}
    </Stack>
  );
};

// ─── Participants & recruitment: TRDS 14, 16-18 ─────────────────────────

/** "18 – 100 years", "From 18 years", "Up to 65 years" */
const ageRange = (
  min?: string | number | null,
  max?: string | number | null,
) => {
  if (hasValue(min) && hasValue(max)) return `${min} – ${max} years`;
  if (hasValue(min)) return `From ${min} years`;
  if (hasValue(max)) return `Up to ${max} years`;
  return null;
};

const count = (value?: number | null) =>
  hasValue(value) ? Number(value).toLocaleString() : null;

export const hasParticipants = (protocol: IResearchRegistry) =>
  hasValue([
    protocol.inclusion_criteria,
    protocol.exclusion_criteria,
    protocol.sample_size,
    protocol.recruitment_status,
    protocol.first_enrollment_date,
  ]);

export const ParticipantsSection: React.FC<TProps> = ({ protocol }) => {
  const inclusion = protocol.inclusion_criteria;
  return (
    <Stack gap="lg">
      <FieldGrid>
        <Field
          label="Recruitment status"
          value={
            hasValue(protocol.recruitment_status) ? (
              <Badge
                size="sm"
                variant="light"
                tt="none"
                c="teal.9"
                bg="teal.1"
                style={{ whiteSpace: 'normal', height: 'auto' }}
              >
                {protocol.recruitment_status}
              </Badge>
            ) : null
          }
        />
        <Field
          label="Date of first enrollment"
          value={formatDate(protocol.first_enrollment_date) || null}
        />
        <Field
          label="Target sample size (Nepal)"
          value={count(protocol.sample_size?.nepal_sample_size)}
        />
        <Field
          label="Target sample size (total)"
          value={count(protocol.sample_size?.global_sample_size)}
        />
        <Field label="Sex" value={readable(inclusion?.sex)} />
        <Field
          label="Age"
          value={ageRange(inclusion?.min_age, inclusion?.max_age)}
        />
      </FieldGrid>
      <Field label="Key inclusion criteria" value={inclusion?.other_details} />
      <Field
        label="Key exclusion criteria"
        value={protocol.exclusion_criteria}
      />
    </Stack>
  );
};

// ─── Outcomes: TRDS 19, 20 ──────────────────────────────────────────────

type TOutcome = NonNullable<IResearchRegistry['outcomes']>['primary'][number];

function OutcomeList({ title, items }: { title: string; items?: TOutcome[] }) {
  const list = (items ?? []).filter((item) => hasValue(item?.name));
  if (!list.length) return null;
  return (
    <Stack gap="xs">
      <SubTitle>{title}</SubTitle>
      {list.map((outcome, index) => (
        <SoftCard key={index}>
          <Stack gap={6}>
            <Text fz="caption_l" fw={600} c="black">
              {outcome.name}
            </Text>
            {outcome.metric && (
              <Text fz="caption_l" c="dimmed">
                <Text span fz="caption_l" fw={500} c="gray.8">
                  Measured by:{' '}
                </Text>
                {outcome.metric}
              </Text>
            )}
            {outcome.timepoint && (
              <Text fz="caption_l" c="dimmed">
                <Text span fz="caption_l" fw={500} c="gray.8">
                  Timepoint:{' '}
                </Text>
                {outcome.timepoint}
              </Text>
            )}
          </Stack>
        </SoftCard>
      ))}
    </Stack>
  );
}

export const hasOutcomes = ({ outcomes }: IResearchRegistry) =>
  hasValue([outcomes?.primary, outcomes?.secondary]);

export const OutcomesSection: React.FC<TProps> = ({ protocol }) => (
  <Stack gap="lg">
    <OutcomeList title="Primary outcomes" items={protocol.outcomes?.primary} />
    <OutcomeList
      title="Key secondary outcomes"
      items={protocol.outcomes?.secondary}
    />
  </Stack>
);

// ─── Ethics review & completion: TRDS 21, 22 ────────────────────────────

export const hasEthicsReview = (protocol: IResearchRegistry) =>
  hasValue([
    protocol.ethics_committee,
    protocol.approval_status,
    protocol.completion_date,
  ]);

export const EthicsReviewSection: React.FC<TProps> = ({ protocol }) => {
  const committee = protocol.ethics_committee;
  const milestones = [
    { label: 'Ethics approval', date: protocol.registration_date },
    { label: 'First enrollment', date: protocol.first_enrollment_date },
    { label: 'Study completion', date: protocol.completion_date },
  ].filter((item) => hasValue(item.date));
  const done = milestones.filter(
    (item) => !dayjs(item.date).isAfter(dayjs()),
  ).length;

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
      <Stack gap="md">
        <Field label="Ethics review status" value={protocol.approval_status} />
        <Field
          label="Date of approval"
          value={formatDate(protocol.registration_date) || null}
        />
        {committee && (
          <Field
            label="Ethics committee"
            value={
              <Stack gap={4}>
                <Text fz="caption_l" fw={500} c="gray.8">
                  {committee.name}
                </Text>
                <ContactLines
                  email={committee.email}
                  phone={committee.phone}
                  address={committee.address}
                />
              </Stack>
            }
          />
        )}
        <Field
          label="Completion date"
          value={formatDate(protocol.completion_date) || null}
        />
      </Stack>

      {milestones.length > 1 && (
        <Timeline
          active={done - 1}
          bulletSize={20}
          lineWidth={2}
          color="blue"
          data-testid="registry-timeline"
        >
          {milestones.map((item, index) => (
            <Timeline.Item
              key={item.label}
              bullet={index < done ? <IconCheck size={12} /> : undefined}
              title={
                <Text fz="caption_l" fw={500} c="black">
                  {item.label}
                </Text>
              }
            >
              <Text fz="caption_m" c="dimmed">
                {formatDate(item.date)}
              </Text>
            </Timeline.Item>
          ))}
        </Timeline>
      )}
    </SimpleGrid>
  );
};
