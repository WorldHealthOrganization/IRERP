import { IRC_FORM_STEPS_TITLE } from '@/constants/irc';
import { PROTOCOL_FORM_STEPS_TITLE } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Alert,
  Box,
  Button,
  Card,
  Collapse,
  Divider,
  Flex,
  List,
  Paper,
  Progress,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconChevronDown,
  IconChevronRight,
  IconInfoCircle,
  IconStar,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { isSnakeCase, snakeToKebabCase } from '@utils/stringUtils';
import { Link } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';

interface FormReadiness {
  is_complete: boolean;
  errors: string[];
  page: string;
  missing_fields: string[];
}

export type AllReadiness = {
  score: number;
  [key: string]: keyof AllReadiness extends 'score' ? number : FormReadiness;
};

export interface ReadinessScoreComponentProps {
  readiness: AllReadiness;
  totalScore?: number;
  type?: 'irc' | 'protocol';
  withMissingFields?: boolean;
}

interface ReadinessItemProps {
  error: string;
  item: FormReadiness;
  itemKey: string;
  type?: 'irc' | 'protocol';
  withMissingFields?: boolean;
}

function ReadinessItem({
  error,
  item,
  itemKey,
  type,
  withMissingFields = false,
}: ReadinessItemProps) {
  const { t } = useTranslation();
  const [openedMissingFields, { toggle: toggleMissingFields }] =
    useDisclosure(false);

  const icon = withMissingFields ? (
    <Tooltip
      withArrow
      fz="xs"
      fw={400}
      label={
        openedMissingFields ? 'Hide Missing Fields' : 'View Missing Fields'
      }
    >
      <ActionIcon
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleMissingFields();
        }}
        variant="transparent"
        className="cursor-pointer"
      >
        {openedMissingFields ? (
          <IconChevronDown color="gray" />
        ) : (
          <IconChevronRight color="gray" />
        )}
      </ActionIcon>
    </Tooltip>
  ) : (
    <IconChevronRight color="gray" />
  );

  return (
    <Alert
      component={Link}
      // @ts-expect-error TypeScript doesn't recognize the structure
      to={item.page}
      p="sm"
      bg="transparent"
      c="transparent"
      icon={icon}
    >
      <>
        <Stack gap={4}>
          <Text fz="sm" className="hover:underline">
            {error || ''}
          </Text>
          <Text c="dimmed" fz="xs">
            {type === 'irc'
              ? IRC_FORM_STEPS_TITLE[
                  itemKey as keyof typeof IRC_FORM_STEPS_TITLE
                ]
              : type === 'protocol'
                ? t(
                    PROTOCOL_FORM_STEPS_TITLE[
                      snakeToKebabCase(
                        itemKey,
                      ) as keyof typeof PROTOCOL_FORM_STEPS_TITLE
                    ],
                  )
                : ''}
          </Text>
        </Stack>
        {withMissingFields && (
          <Collapse in={openedMissingFields}>
            <Divider my="xs" />
            <Flex direction="column" justify="flex-start">
              <Text fz="xs" c="blue.7" fw={500} mb={4}>
                Missing Fields
              </Text>
              <List
                size="xs"
                spacing={4}
                icon={
                  <ThemeIcon
                    variant="transparent"
                    c="gray.7"
                    p={0}
                    m={0}
                    size={12}
                  >
                    <IconInfoCircle size={12} />
                  </ThemeIcon>
                }
              >
                {item?.missing_fields?.map((field) => (
                  <List.Item key={field}>
                    <Link to={item.page}>
                      <Text fz="xs" fw={400} className="hover:underline">
                        {isSnakeCase(field) ? normalizeSnakeCase(field) : field}
                      </Text>
                    </Link>
                  </List.Item>
                ))}
              </List>
            </Flex>
          </Collapse>
        )}
      </>
    </Alert>
  );
}

export default function ReadinessScoreComponent({
  readiness,
  totalScore,
  type,
  withMissingFields = false,
}: ReadinessScoreComponentProps) {
  const [opened, { toggle }] = useDisclosure(false);

  const { score, ...rest }: AllReadiness = readiness || {
    score: 0,
  };

  const errorCount: number = Object.keys(rest).reduce(
    (acc: number, key: string) => {
      if (key === 'score' || typeof rest?.[key] !== 'object') return acc;
      const item: FormReadiness = rest?.[key];
      if (!item?.is_complete) {
        return acc + (item?.errors?.length || 0);
      }
      return acc;
    },
    0,
  );

  const totalScoreCalculated = totalScore
    ? totalScore
    : Object.keys(rest).length;

  function getStatus() {
    if (score <= Math.ceil((2 / 5) * totalScoreCalculated)) {
      return 'Critical';
    } else if (score <= Math.ceil((4 / 5) * totalScoreCalculated)) {
      return 'Almost there';
    } else {
      return 'High';
    }
  }

  return (
    <Card withBorder radius="xl" p={0}>
      <Box p="sm">
        <Text fz="caption_l" fw={500}>
          Readiness Score
        </Text>
        <Flex gap="xs" align="center">
          <Box flex={'1 1 60%'}>
            <Progress
              value={(score * 100) / totalScoreCalculated}
              color="blue.7"
              striped
            />
          </Box>
          <Text fz="xs" c="dimmed">
            {getStatus()}
          </Text>
        </Flex>
        <Alert
          c="transparent"
          bg="transparent"
          icon={<IconInfoCircle color="var(--mantine-color-dimmed)" />}
        >
          <Text c="dimmed" fz="caption_l">
            This score reflects the completeness and compliance of your
            submission
          </Text>
        </Alert>
        <Button
          color="gray.4"
          c="dark"
          variant="outline"
          size="sm"
          fw={500}
          leftSection={
            <ThemeIcon variant="subtle" size="sm" style={{ rotate: '45deg' }}>
              <IconStar size={14} stroke={2} />
            </ThemeIcon>
          }
          rightSection={
            <ThemeIcon size="sm" variant="light" c="gray">
              {errorCount}
            </ThemeIcon>
          }
          onClick={toggle}
        >
          Requirements
        </Button>
      </Box>
      <Collapse in={opened}>
        <Paper bg="blue.0">
          {Object.entries(readiness || {}).map(
            ([key, item]: [string, FormReadiness | number]) => {
              if (typeof item === 'number') return null;
              return (
                <Fragment key={key}>
                  {Array.isArray(item?.errors) &&
                    item?.errors?.map((error, i) => (
                      <ReadinessItem
                        key={`${key}-${i}`}
                        error={error}
                        item={item}
                        itemKey={key}
                        type={type}
                        withMissingFields={withMissingFields}
                      />
                    ))}
                </Fragment>
              );
            },
          )}
        </Paper>
      </Collapse>
    </Card>
  );
}
