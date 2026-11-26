import { formatInstitutionName } from '@utils/irc.utils';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { Card, Group, NumberFormatter, rem, Stack, Text } from '@mantine/core';
import { isNotEmptyArray } from '@utils/array.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useParams } from 'react-router-dom';

export default function SummaryStatusbar() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  return (
    <>
      <Card
        bg="blue.0"
        p={rem(16)}
        withBorder
        className="border-[var(--mantine-color-blue-4)]"
        shadow="xs"
        radius="xxl"
      >
        <Group gap={rem(8)} align="flex-start" justify="space-around">
          <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              Study Type & Design
            </Text>
            <Text
              fz="caption_m"
              c="blue.10"
              fw={500}
              className="truncate max-w-[230px]"
              title={
                protocolData?.summary?.study_type &&
                normalizeSnakeCase(protocolData?.summary?.study_type)
              }
            >
              {protocolData?.summary?.study_type
                ? normalizeSnakeCase(protocolData?.summary?.study_type)
                : '-'}
            </Text>
            <Text
              fz="caption_m"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
              title={
                protocolData?.methodology?.study_design_display &&
                normalizeSnakeCase(
                  protocolData?.methodology?.study_design_display,
                )
              }
            >
              {protocolData?.methodology?.study_design_display
                ? normalizeSnakeCase(
                    protocolData?.methodology?.study_design_display,
                  )
                : '-'}
            </Text>
          </Stack>
          <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              Study Site
            </Text>
            <Text
              fz="caption_l"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
              title={
                isNotEmptyArray(protocolData?.summary?.study_sites)
                  ? protocolData?.summary?.study_sites
                      ?.map((site) =>
                        formatInstitutionName(
                          site?.name as string,
                          site?.district as string,
                        ),
                      )
                      .join('; ')
                  : undefined
              }
            >
              {isNotEmptyArray(protocolData?.summary?.study_sites)
                ? protocolData?.summary?.study_sites
                    ?.map((site) =>
                      formatInstitutionName(
                        site?.name as string,
                        site?.district as string,
                      ),
                    )
                    .join('; ')
                : '-'}
            </Text>
          </Stack>
          <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              PI Affiliation
            </Text>
            <Text
              fz="caption_m"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
              title={
                protocolData?.summary?.pi_affiliation_institute || undefined
              }
            >
              {protocolData?.summary?.pi_affiliation_institute || '-'}
            </Text>
            <Text
              fz="caption_m"
              c="blue.9"
              fw={400}
              className="truncate max-w-[230px]"
              title={protocolData?.summary?.pi_affiliation_address || undefined}
            >
              {protocolData?.summary?.pi_affiliation_address
                ? protocolData?.summary?.pi_affiliation_address
                : '-'}
            </Text>
          </Stack>
          {/* <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              Risk Level
            </Text>
            <Text
              fz="caption_l"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
              title={protocolData?.summary?.risk_level}
            >
              {protocolData?.summary?.risk_level ?? '-'}
            </Text>
          </Stack> */}
          <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              Total Budget
            </Text>
            <Text
              fz="caption_l"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
            >
              {protocolData?.summary?.total_budget
                ? NumberFormatter({
                    value: protocolData?.summary?.total_budget,
                    thousandSeparator: true,
                    prefix: 'NPR ',
                  })
                : '-'}
            </Text>
          </Stack>
          <Stack gap={0}>
            <Text fz="caption_l" c="blue.10" fw={600}>
              Student Research
            </Text>
            <Text
              fz="caption_l"
              c="blue.9"
              fw={500}
              className="truncate max-w-[230px]"
              title={protocolData?.summary?.is_student_research ? 'Yes' : 'No'}
            >
              {protocolData?.summary?.is_student_research
                ? `Yes/${protocolData?.summary?.academic_degree}`
                : `No/${protocolData?.summary?.is_foreign_researcher ? 'International Researcher' : 'National Researcher'}`}
            </Text>
          </Stack>
        </Group>
      </Card>
    </>
  );
}
