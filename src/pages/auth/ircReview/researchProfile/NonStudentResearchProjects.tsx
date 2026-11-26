import { ircResearch } from '@/validations/irc.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Button, rem, Stack, Text } from '@mantine/core';
import { IconNotes } from '@tabler/icons-react';
const NonStudentResearchProjects = ({
  researchDetails,
}: {
  researchDetails: ircResearch;
}) => {
  return (
    <>
      <Stack gap={rem(2)} w="full" className="text-wrap">
        <Text size="caption_l" fw={500} className="text-wrap">
          Number of non-student research projects conducted annually
        </Text>
        <Text c="gray" size="body_s" fw={400}>
          {researchDetails?.non_student_research_project ?? '-'}
        </Text>
        <Stack py={rem(10)}>
          {Array.isArray(researchDetails.research_documents) &&
            researchDetails.research_documents.length > 0 &&
            researchDetails.research_documents.map((doc, index) => (
              <Button
                key={index}
                style={{
                  boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #B4C7F8',
                }}
                fs="caption_l"
                fw={500}
                size="xs"
                variant="default"
                w="fit-content"
                leftSection={<IconNotes size={16} color="blue" />}
                onClick={() => downloadAuthFile(doc?.file as string)}
              >
                Proof of research completed
              </Button>
            ))}
        </Stack>
      </Stack>
    </>
  );
};

export default NonStudentResearchProjects;
