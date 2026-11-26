import { IResearchRegistry } from '@/interface/protocol.interface';
import { Box, Paper, Stack, Text, UnstyledButton } from '@mantine/core';
import { useScrollSpy } from '@mantine/hooks';
import React from 'react';
import {
  SECTIONS_CONTAINER_ID,
  visibleSections,
} from './research-registry-sections';

export interface ResearchRegistrySidebarProps {
  protocol: IResearchRegistry;
}

/** "On this page": the section links, the one being read highlighted */
export const ResearchRegistrySidebar: React.FC<
  ResearchRegistrySidebarProps
> = ({ protocol }) => {
  const sections = visibleSections(protocol);
  // Reads the section headings on mount; the sections render with the sidebar
  const spy = useScrollSpy({ selector: `#${SECTIONS_CONTAINER_ID} h2` });

  const goTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  if (sections.length < 2) return null;

  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      style={{ position: 'sticky', top: 80 }}
      data-testid="registry-on-this-page"
    >
      <Text fz="caption_l" fw={600} c="black" mb="xs">
        On this page
      </Text>
      <Stack gap={2}>
        {sections.map((section) => {
          const active = spy.data[spy.active]?.id === section.id;
          return (
            <UnstyledButton
              key={section.id}
              onClick={() => goTo(section.id)}
              aria-current={active ? 'true' : undefined}
              py={6}
              px="sm"
              style={{
                borderRadius: 'var(--mantine-radius-sm)',
                borderLeft: `2px solid var(--mantine-color-${active ? 'blue-6' : 'gray-2'})`,
                background: active ? 'var(--mantine-color-blue-0)' : undefined,
              }}
            >
              <Box
                fz="caption_l"
                fw={active ? 600 : 400}
                c={active ? 'blue.8' : 'gray.7'}
              >
                {section.title}
              </Box>
            </UnstyledButton>
          );
        })}
      </Stack>
    </Paper>
  );
};

export default ResearchRegistrySidebar;
