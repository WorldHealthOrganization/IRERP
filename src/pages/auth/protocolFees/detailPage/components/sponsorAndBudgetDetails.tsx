import { ISponsorAndBudget } from '@/interface/protocol.interface';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Anchor,
  Badge,
  Box,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TypographyStylesProvider,
} from '@mantine/core';
import { IconPaperclip } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { UploadResponse } from '@utils/uploadFile';
import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import { DetailCard, Field, SectionTitle, formatMoney } from './detail.utils';
import { isSelfSponsored } from './quickStatsBar';

interface SponsorAndBudgetDetailsProps {
  data: ISponsorAndBudget;
}

const isUploadResponse = (file: UploadResponse | ID): file is UploadResponse =>
  !!file && typeof file === 'object' && 'file' in file;

type TSponsor = ISponsorAndBudget['sponsors'][number];

function Sponsor({ sponsor }: { sponsor: TSponsor }) {
  const files = Array.isArray(sponsor?.primary_sponsor_file)
    ? sponsor.primary_sponsor_file.flatMap((item) =>
        Array.isArray(item?.files) ? item.files.filter(isUploadResponse) : [],
      )
    : [];
  const place = [
    sponsor?.address,
    sponsor?.district,
    sponsor?.state,
    sponsor?.country,
  ]
    .filter(Boolean)
    .join(', ');
  const budgets = [
    formatMoney(
      sponsor?.estimated_budget,
      sponsor?.estimated_budget_currency,
      false,
    ),
    formatMoney(sponsor?.local_budget, sponsor?.local_budget_currency, false),
  ];

  return (
    <Paper p="sm" radius="md" bg="#F9F9F9">
      <Stack gap={6}>
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <Box style={{ minWidth: 0 }}>
            <Text fz="caption_l" fw={500} c="black">
              {sponsor?.name || sponsor?.sponsor || 'Sponsor'}
            </Text>
            {place && (
              <Text fz="caption_m" c="dimmed">
                {place}
              </Text>
            )}
          </Box>
          {sponsor?.type && (
            <Badge size="xs" radius="sm" tt="none" c="blue.8" bg="blue.1">
              {normalizeSnakeCase(sponsor.type)}
            </Badge>
          )}
        </Group>
        {(budgets[0] || budgets[1]) && (
          <Group gap="lg">
            {budgets[0] && (
              <Text fz="caption_m" c="gray.7">
                Estimated{' '}
                <Text span fz="caption_m" fw={600} c="gray.9">
                  {budgets[0]}
                </Text>
              </Text>
            )}
            {budgets[1] && (
              <Text fz="caption_m" c="gray.7">
                Local{' '}
                <Text span fz="caption_m" fw={600} c="gray.9">
                  {budgets[1]}
                </Text>
              </Text>
            )}
          </Group>
        )}
        {files.map((file, index) => (
          <Anchor
            key={index}
            component="button"
            type="button"
            fz="caption_m"
            fw={500}
            onClick={() =>
              downloadAuthFile(file?.file as string, 'preview', file?.title)
            }
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <IconPaperclip size={12} />
            {file?.title || 'Sponsor document'}
          </Anchor>
        ))}
        {(sponsor?.not_applicable_reason ||
          sponsor?.sponsor_file_not_applicable) && (
          <Text fz="caption_m" c="dimmed">
            Document not applicable: {sponsor?.not_applicable_reason || 'N/A'}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}

export default function SponsorAndBudgetDetails({
  data,
}: SponsorAndBudgetDetailsProps) {
  const selfSponsored = isSelfSponsored(data);
  const sponsors = data?.sponsors ?? [];

  return (
    <DetailCard>
      <Stack gap="md">
        <SectionTitle>Sponsor & Budget</SectionTitle>

        <Field
          label="Funding model"
          value={
            <Group gap={8} wrap="nowrap">
              <Box
                w={8}
                h={8}
                bg={selfSponsored ? 'orange.6' : 'blue.6'}
                style={{ borderRadius: '50%', flexShrink: 0 }}
              />
              {selfSponsored ? 'Self-sponsored' : 'Externally sponsored'}
            </Group>
          }
        />

        <SimpleGrid cols={2} spacing="md" verticalSpacing="md">
          <Field
            label="Total budget"
            value={formatMoney(
              data?.total_budget,
              data?.total_budget_currency,
              false,
            )}
          />
          <Field
            label="Source of funding"
            value={
              data?.source_of_funding
                ? normalizeSnakeCase(data.source_of_funding)
                : null
            }
          />
          <Field
            label="Local budget currency"
            value={data?.self_funding_local_budget_currency}
          />
        </SimpleGrid>

        {sponsors.length > 0 && (
          <Stack gap="xs">
            <Divider color="gray.2" />
            <ViewLabel>Sponsors ({sponsors.length})</ViewLabel>
            {sponsors.map((sponsor, index) => (
              <Sponsor key={index} sponsor={sponsor} />
            ))}
            {data?.is_secondary_sponsor && (
              <Text fz="caption_m" c="dimmed">
                This protocol also has a secondary sponsor.
              </Text>
            )}
          </Stack>
        )}

        {data?.budget_breakdown && (
          <Stack gap="xs">
            <Divider color="gray.2" />
            <ViewLabel>Budget breakdown</ViewLabel>
            <Paper
              p="sm"
              radius="md"
              bg="#F9F9F9"
              style={{ overflowX: 'auto' }}
              data-testid="budget-breakdown"
            >
              {/* Rich text from the protocol form, rendered like RichTextView */}
              <TypographyStylesProvider p={0}>
                <Box
                  fz="caption_l"
                  c="gray.8"
                  dangerouslySetInnerHTML={{ __html: data.budget_breakdown }}
                />
              </TypographyStylesProvider>
            </Paper>
          </Stack>
        )}
      </Stack>
    </DetailCard>
  );
}
