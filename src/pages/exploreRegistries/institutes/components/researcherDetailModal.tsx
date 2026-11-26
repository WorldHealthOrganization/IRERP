import { IResponse } from '@/interface/api.interface';
import { ResearcherRegistry } from '@/validations/researcher.validation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Group,
  Paper,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import ExpandableBadges from '@pages/exploreRegistries/component/ExpandableBadge';
import {
  DetailCard,
  SectionHeader,
  StatusBadge,
} from '@pages/researchRegistry/components/detailComponents/detail.utils';
import {
  IconBuildingBank,
  IconChevronRight,
  IconInboxOff,
  IconMicroscope,
  IconUserSearch,
  IconX,
} from '@tabler/icons-react';
import { prettyJoin } from '@utils/stringUtils';
import { useNavigate } from 'react-router-dom';

interface ResearcherDetailModalProps {
  researcherId: string;
}

const ResearcherDetailSkeleton = () => (
  <Stack gap="md" py="md">
    <Group gap="md" align="center">
      <Paper w={rem(48)} h={rem(48)} radius="xl" bg="gray.1" />
      <Stack gap={rem(6)} style={{ flex: 1 }}>
        <Paper h={rem(18)} w="45%" bg="gray.1" radius="md" />
        <Paper h={rem(12)} w="65%" bg="gray.1" radius="md" />
      </Stack>
    </Group>
    <Paper h={rem(120)} bg="gray.0" radius="md" />
    <Paper h={rem(160)} bg="gray.0" radius="md" />
  </Stack>
);

export default function ResearcherDetailModal({
  researcherId,
}: ResearcherDetailModalProps) {
  const navigate = useNavigate();

  const profileFetch = useFetch<'get', IResponse<ResearcherRegistry>>(
    `/profiles/${researcherId}/public`,
    'get',
    { noAuth: true, enabled: !!researcherId },
  );
  const researcher = profileFetch.data?.data;
  const { t } = useTranslation();

  const fullName = researcher
    ? prettyJoin(
        researcher.first_name,
        researcher.middle_name,
        researcher.last_name,
      ) ||
      researcher.fullname ||
      'Unnamed Researcher'
    : 'Unnamed Researcher';

  const affiliations = (researcher?.institutions || []).map((institution) => {
    const location = prettyJoin(
      institution.institution_city,
      institution.institution_state,
      institution.institution_country,
    );
    return {
      id: institution.institution_id ?? institution.institution_name,
      name: `${institution.institution_name || ''}${location ? ` - ${location}` : ''}`,
    };
  });

  const expertise = (researcher?.technical_expertise || []).map(
    (expertiseItem) => ({
      id: expertiseItem.id,
      name: expertiseItem.name || '',
    }),
  );

  const researchList = researcher?.research_involvement || [];

  const handleOpenProtocol = (researchId: string | number) => {
    modals.close('researcherProfileModal');
    navigate(`/research-registry/${String(researchId)}`);
  };

  return (
    <>
      <Group justify="space-between" pb={rem(12)}>
        <Group gap={rem(8)} align="center">
          <ThemeIcon variant="light" color="blue" size="md" radius="md">
            <IconUserSearch size={16} />
          </ThemeIcon>
          <Title order={6} fw={600}>
            {t('exploreRegistry.institute.detail.researcherDetails')}
          </Title>
        </Group>
        <ActionIcon
          variant="outline"
          classNames={{ root: 'border-[var(--mantine-color-gray-4)]' }}
          c="gray.6"
          onClick={() => modals.closeAll()}
          bg="gray.0"
          radius="md"
          style={{
            border: 'none',
          }}
        >
          <IconX size={16} stroke={2} />
        </ActionIcon>
      </Group>

      <ScrollAreaAutosize mah="75dvh" scrollbars="y" offsetScrollbars>
        {profileFetch.isLoading || profileFetch.isFetching ? (
          <ResearcherDetailSkeleton />
        ) : !researcher ? (
          <Stack gap={rem(4)} align="center" py="lg">
            <ThemeIcon variant="light" color="gray" size="xl" radius="md">
              <IconInboxOff size={24} />
            </ThemeIcon>
            <Text fz="body_s" fw={500} c="gray.8">
              {t('exploreRegistry.institute.detail.noResearcherDetails')}
            </Text>
            <Text fz="caption_l" c="dimmed">
              {t('exploreRegistry.institute.detail.noResearcherDetailsDesc')}
            </Text>
          </Stack>
        ) : (
          <Stack gap="md">
            <DetailCard bg="gray.0" p="md">
              <Group
                justify="space-between"
                align="flex-start"
                wrap="wrap"
                gap="sm"
              >
                <Group gap="md" wrap="nowrap" align="center" miw={0}>
                  <Avatar
                    color="blue"
                    radius="xl"
                    size="md"
                    variant="light"
                    name={fullName}
                  />
                  <Stack gap={2} miw={0}>
                    <Text fz="body_l" fw={600} c="gray.9" lineClamp={1}>
                      {fullName}
                    </Text>
                    {researcher.email && (
                      <Text fz="caption_l" c="dimmed" truncate>
                        {researcher.email}
                      </Text>
                    )}
                    {researcher.irc_status && (
                      <Badge
                        size="sm"
                        variant="light"
                        color="teal"
                        tt="none"
                        fw={500}
                        mt={rem(2)}
                      >
                        {researcher.irc_status}
                      </Badge>
                    )}
                  </Stack>
                </Group>

                <Group gap={rem(6)} align="start" justify="start" wrap="nowrap">
                  <ThemeIcon variant="light" color="blue" size="md" radius="md">
                    <IconMicroscope size={16} />
                  </ThemeIcon>
                  <Stack gap={0} align="flex-start">
                    <Text
                      fz="xs"
                      fw={600}
                      c="dimmed"
                      tt="uppercase"
                      style={{ letterSpacing: '0.4px' }}
                    >
                      {t('exploreRegistry.institute.detail.involvedResearch')}
                    </Text>
                    <Text fw={700} fz="body_m" c="gray.9" ta="right">
                      {researchList.length}
                    </Text>
                  </Stack>
                </Group>
              </Group>

              {affiliations.length > 0 && (
                <Group gap={rem(6)} wrap="wrap" mt="md">
                  <Text
                    fz="xs"
                    fw={600}
                    c="dimmed"
                    tt="uppercase"
                    style={{ letterSpacing: '0.4px' }}
                  >
                    {t('exploreRegistry.institute.detail.affiliations')}
                  </Text>
                  {affiliations.map((affiliation, index) => (
                    <Badge
                      key={index}
                      size="sm"
                      variant="light"
                      color="blue"
                      tt="none"
                      fw={500}
                      leftSection={<IconBuildingBank size={12} />}
                    >
                      {affiliation.name}
                    </Badge>
                  ))}
                </Group>
              )}
            </DetailCard>

            {expertise.length > 0 && (
              <Paper p="xs" radius="md" withBorder bg="white" shadow="none">
                <Stack gap={rem(4)} py={rem(4)}>
                  <Group gap={rem(8)} align="center">
                    <Box
                      w={rem(4)}
                      h={rem(16)}
                      bg="blue.6"
                      style={{ borderRadius: rem(2) }}
                    />
                    <Text fz="sm" fw={600} c="gray.8">
                      {t('exploreRegistry.institute.detail.technicalExpertise')}
                    </Text>
                  </Group>

                  <Box>
                    <ExpandableBadges
                      items={expertise}
                      maxVisible={4}
                      maxWidth={rem(560)}
                    />
                  </Box>
                </Stack>
              </Paper>
            )}

            {researchList.length === 0 ? (
              <Stack gap={rem(4)} align="center" py="lg">
                <ThemeIcon variant="light" color="gray" size="xl" radius="md">
                  <IconInboxOff size={24} />
                </ThemeIcon>
                <Text fz="body_s" fw={500} c="gray.8">
                  {t('exploreRegistry.institute.detail.noApprovedResearch')}
                </Text>
                <Text fz="caption_l" c="dimmed">
                  {t('exploreRegistry.institute.detail.noApprovedResearchDesc')}
                </Text>
              </Stack>
            ) : (
              <Stack gap={rem(8)}>
                <SectionHeader
                  icon={<IconMicroscope size={20} />}
                  title={`${t('exploreRegistry.institute.detail.involvedResearch')} (${researchList.length})`}
                  description="Approved research this researcher is involved in. Click to view details."
                />
                {researchList.map((research) => (
                  <Paper
                    key={research.id}
                    withBorder
                    radius="md"
                    p="sm"
                    onClick={() => handleOpenProtocol(research.id)}
                    className="group cursor-pointer transition-all hover:border-[var(--mantine-color-blue-5)] hover:shadow-sm"
                    data-testid="researcher-research-entry"
                  >
                    <Group
                      justify="space-between"
                      align="flex-start"
                      wrap="nowrap"
                      gap="sm"
                    >
                      <Stack gap={rem(8)} style={{ flex: 1 }} miw={0}>
                        <Group
                          justify="space-between"
                          align="flex-start"
                          wrap="nowrap"
                          gap="sm"
                        >
                          <Text
                            fz="sm"
                            fw={600}
                            c="gray.9"
                            lh={1.4}
                            lineClamp={2}
                            style={{ flex: 1 }}
                          >
                            {research.scientific_title ||
                              research.public_title ||
                              '\u2014'}
                          </Text>
                          <StatusBadge
                            status={
                              research.protocol_status_label || research.status
                            }
                          />
                        </Group>
                        <Group gap={rem(6)} wrap="wrap">
                          {research.protocol_num && (
                            <Badge
                              variant="outline"
                              color="indigo"
                              size="sm"
                              radius="sm"
                              tt="none"
                              fw={600}
                            >
                              {research.protocol_num}
                            </Badge>
                          )}
                          {research.protocol_type && (
                            <Badge
                              variant="light"
                              color="blue"
                              size="sm"
                              radius="sm"
                              tt="none"
                              fw={500}
                            >
                              {research.protocol_type}
                            </Badge>
                          )}
                          {research.implementing_institute && (
                            <Text
                              fz="caption_m"
                              c="dimmed"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                              }}
                            >
                              {research.implementing_institute}
                            </Text>
                          )}
                        </Group>
                      </Stack>
                      <ThemeIcon
                        variant="light"
                        color="gray"
                        size="lg"
                        radius="md"
                        ml="sm"
                        className="transition-transform group-hover:translate-x-0.5"
                      >
                        <IconChevronRight size={18} />
                      </ThemeIcon>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            )}
          </Stack>
        )}
      </ScrollAreaAutosize>
    </>
  );
}
