import useTranslation from '@hooks/useTranslation';
import { Institute } from '@/validations/institutes.validation';
import { prettyJoin } from '@utils/stringUtils';
import {
  Anchor,
  Avatar,
  Badge,
  Box,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconBuildingBank,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
} from '@tabler/icons-react';

export interface InstituteDetailHeaderProps {
  institute: Institute;
}

const InstituteDetailHeader = ({ institute }: InstituteDetailHeaderProps) => {
  const { t } = useTranslation();

  const address = prettyJoin(
    institute.city as string,
    institute.state as string,
    institute.country as string,
  );

  const email = institute.contact_person_email;
  const phone = institute.primary_phone;

  const contactFullName = institute.contact_person
    ? prettyJoin(
        institute.contact_person.first_name,
        institute.contact_person.middle_name,
        institute.contact_person.last_name,
      )
    : null;

  const websiteHref = institute.website?.startsWith('http')
    ? institute.website
    : institute.website
      ? `https://${institute.website}`
      : undefined;

  return (
    <Paper bg="white" radius="lg" p="md" mb="md" withBorder shadow="xs">
      <Stack gap="xs">
        <Group justify="space-between" align="flex-start" wrap="wrap">
          <Group gap="sm" wrap="nowrap" align="flex-start" miw={0}>
            <Avatar
              color="blue"
              radius="lg"
              size="lg"
              variant="light"
              name={institute.name}
            >
              <IconBuildingBank size={24} />
            </Avatar>
            <Box miw={0}>
              <Title size="body_xl" fw={700} c="gray.9" lineClamp={2}>
                {institute.name || 'Unnamed Institute'}
              </Title>
              {institute.institute_type_name && (
                <Badge
                  size="sm"
                  variant="light"
                  color="teal"
                  tt="none"
                  fw={500}
                  mt={rem(4)}
                >
                  {institute.institute_type_name}
                </Badge>
              )}
              {address && (
                <Group gap={rem(6)} align="center" mt={rem(4)} wrap="nowrap">
                  <IconMapPin
                    size={14}
                    color="var(--mantine-color-dimmed)"
                    style={{ flexShrink: 0 }}
                  />
                  <Text fz="sm" c="dimmed" truncate>
                    {address}
                  </Text>
                </Group>
              )}
            </Box>
          </Group>

          {websiteHref && (
            <Anchor
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              underline="never"
            >
              <Group gap={rem(6)} align="center" wrap="nowrap">
                <IconWorld size={14} color="var(--mantine-color-blue-6)" />
                <Text fz="sm" c="blue.6" truncate maw={260}>
                  {institute.website}
                </Text>
              </Group>
            </Anchor>
          )}
        </Group>

        <Grid gutter="xs" mt={rem(8)}>
          <Grid.Col span={{ base: 6, sm: 6, md: 3 }}>
            <Paper p="xs" bg="gray.0" radius="md">
              <Group gap="xs" wrap="nowrap" align="center">
                <ThemeIcon variant="light" color="blue" size="sm" radius="sm">
                  <IconBuildingBank size={14} />
                </ThemeIcon>
                <Box style={{ overflow: 'hidden', minWidth: 0 }}>
                  <Text fz="xs" c="dimmed" fw={600} tt="uppercase" truncate>
                    {t('exploreRegistry.institute.detail.contactPerson')}
                  </Text>
                  <Text fz="xs" fw={600} c="gray.9" truncate>
                    {contactFullName || '\u2014'}
                  </Text>
                </Box>
              </Group>
            </Paper>
          </Grid.Col>

          <Grid.Col span={{ base: 6, sm: 6, md: 3 }}>
            <Paper p="xs" bg="gray.0" radius="md">
              <Group gap="xs" wrap="nowrap" align="center">
                <ThemeIcon variant="light" color="teal" size="sm" radius="sm">
                  <IconMail size={14} />
                </ThemeIcon>
                <Box style={{ overflow: 'hidden', minWidth: 0 }}>
                  <Text fz="xs" c="dimmed" fw={600} tt="uppercase" truncate>
                    {t('exploreRegistry.institute.detail.email')}
                  </Text>
                  <Text fz="xs" fw={600} c="gray.9" truncate>
                    {email || '\u2014'}
                  </Text>
                </Box>
              </Group>
            </Paper>
          </Grid.Col>

          <Grid.Col span={{ base: 6, sm: 6, md: 3 }}>
            <Paper p="xs" bg="gray.0" radius="md">
              <Group gap="xs" wrap="nowrap" align="center">
                <ThemeIcon variant="light" color="violet" size="sm" radius="sm">
                  <IconPhone size={14} />
                </ThemeIcon>
                <Box style={{ overflow: 'hidden', minWidth: 0 }}>
                  <Text fz="xs" c="dimmed" fw={600} tt="uppercase" truncate>
                    {t('exploreRegistry.institute.detail.phone')}
                  </Text>
                  <Text fz="xs" fw={600} c="gray.9" truncate>
                    {phone || '\u2014'}
                  </Text>
                </Box>
              </Group>
            </Paper>
          </Grid.Col>

          <Grid.Col span={{ base: 6, sm: 6, md: 3 }}>
            <Paper p="xs" bg="gray.0" radius="md">
              <Group gap="xs" wrap="nowrap" align="center">
                <ThemeIcon variant="light" color="orange" size="sm" radius="sm">
                  <IconWorld size={14} />
                </ThemeIcon>
                <Box style={{ overflow: 'hidden', minWidth: 0 }}>
                  <Text fz="xs" c="dimmed" fw={600} tt="uppercase" truncate>
                    {t('exploreRegistry.institute.detail.website')}
                  </Text>
                  <Text fz="xs" fw={600} c="gray.9" truncate>
                    {institute.website || '\u2014'}
                  </Text>
                </Box>
              </Group>
            </Paper>
          </Grid.Col>
        </Grid>
      </Stack>
    </Paper>
  );
};

export default InstituteDetailHeader;
