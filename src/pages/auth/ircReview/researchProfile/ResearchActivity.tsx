import { ircResearch } from '@/validations/irc.validation';
import { rem, Stack, Text } from '@mantine/core';
/**
 * ResearchActivity
 *
 * This component displays whether the institution/department is a teaching
 * facility and if so, the number of student research projects conducted
 * annually.
 *
 * This component is used on the IRC Review page.
 *
 * @returns {React.ReactElement} The ResearchActivity component.
 */
const ResearchActivity = ({
  researchDetails,
}: {
  researchDetails: ircResearch;
}) => {
  return (
    <Stack gap={rem(16)}>
      <Stack gap={rem(2)} mb={rem(16)}>
        <Text size="caption_l" fw={500}>
          The institution/department is a teaching facility
        </Text>
        <Text c="gray" size="body_s" fw={400}>
          {researchDetails?.is_teaching_facility ? 'Yes' : 'No'}{' '}
        </Text>
      </Stack>
      {researchDetails?.is_teaching_facility && (
        <Stack gap={rem(2)} mb={rem(16)}>
          <Text size="caption_l" fw={500}>
            Student Research Projects Annually
          </Text>
          <Text c="gray" size="body_s" fw={400}>
            {researchDetails?.student_research_project ?? '-'}
          </Text>
        </Stack>
      )}
    </Stack>
  );
};

export default ResearchActivity;
