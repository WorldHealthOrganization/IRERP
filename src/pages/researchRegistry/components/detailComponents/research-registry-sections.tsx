import { IResearchRegistry } from '@/interface/protocol.interface';
import { Stack } from '@mantine/core';
import React from 'react';
import { Section } from './registry.utils';
import {
  ContactsSection,
  EthicsReviewSection,
  FundingSection,
  OutcomesSection,
  ParticipantsSection,
  RegistrationSection,
  StudySection,
  hasContacts,
  hasEthicsReview,
  hasFunding,
  hasOutcomes,
  hasParticipants,
  hasRegistration,
  hasStudy,
} from './research-registry-trds';

type TSectionComponent = React.FC<{ protocol: IResearchRegistry }>;

/** The page's sections in order; a section without data is left out */
export const SECTIONS: {
  id: string;
  title: string;
  has: (protocol: IResearchRegistry) => boolean;
  Component: TSectionComponent;
}[] = [
  // WHO Trial Registration Data Set (TRDS 1.3.1) items, in reading order
  {
    id: 'registration',
    title: 'Registration',
    has: hasRegistration,
    Component: RegistrationSection,
  },
  {
    id: 'contacts',
    title: 'Contacts',
    has: hasContacts,
    Component: ContactsSection,
  },
  {
    id: 'study',
    title: 'Study Details',
    has: hasStudy,
    Component: StudySection,
  },
  {
    id: 'participants',
    title: 'Participants & Recruitment',
    has: hasParticipants,
    Component: ParticipantsSection,
  },
  {
    id: 'outcomes',
    title: 'Outcomes',
    has: hasOutcomes,
    Component: OutcomesSection,
  },
  {
    id: 'funding-sponsors',
    title: 'Funding & Sponsors',
    has: hasFunding,
    Component: FundingSection,
  },
  {
    id: 'ethics-review',
    title: 'Ethics Review',
    has: hasEthicsReview,
    Component: EthicsReviewSection,
  },
];

export const visibleSections = (protocol: IResearchRegistry) =>
  SECTIONS.filter((section) => section.has(protocol));

export const SECTIONS_CONTAINER_ID = 'registry-sections';

/** Every section with data, one after another */
export const ResearchRegistrySections: React.FC<{
  protocol: IResearchRegistry;
}> = ({ protocol }) => (
  <Stack gap={40} id={SECTIONS_CONTAINER_ID}>
    {visibleSections(protocol).map(({ id, title, Component }) => (
      <Section key={id} id={id} title={title}>
        <Component protocol={protocol} />
      </Section>
    ))}
  </Stack>
);

export default ResearchRegistrySections;
