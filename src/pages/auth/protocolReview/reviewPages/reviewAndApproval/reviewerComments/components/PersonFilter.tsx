import useTranslation from '@hooks/useTranslation';
import { Badge, ColorSwatch, Group, rem, Select, Text } from '@mantine/core';
import { WORKFLOW } from '../../reviewSummary/components/workflow/WorkflowStep';
import { ALL_COMMENTERS, REVIEWER_COMMENTS_PREFIX } from '../constants';
import { IPerson } from '../types';

interface IPersonFilterProps {
  people: IPerson[];
  personByKey: Map<string, IPerson>;
  totalCount: number;
  value: string;
  onChange: (value: string) => void;
}

const personOption = (p: IPerson) => ({
  value: p.key,
  label:
    p.label === p.role
      ? `${p.label} (${p.count})`
      : `${p.label} · ${p.role} (${p.count})`,
});

export default function PersonFilter({
  people,
  personByKey,
  totalCount,
  value,
  onChange,
}: IPersonFilterProps) {
  const { t } = useTranslation();

  const currentOptions = [
    {
      value: ALL_COMMENTERS,
      label: `${t(`${REVIEWER_COMMENTS_PREFIX}.everyone`)} (${totalCount})`,
    },
    ...people.filter((p) => !p.past).map(personOption),
  ];
  const pastPeople = people.filter((p) => p.past);
  const options = pastPeople.length
    ? [
        {
          group: t(`${REVIEWER_COMMENTS_PREFIX}.currentPeople`),
          items: currentOptions,
        },
        {
          group: t(`${REVIEWER_COMMENTS_PREFIX}.pastPeople`),
          items: pastPeople.map(personOption),
        },
      ]
    : currentOptions;

  return (
    <Select
      label={t(`${REVIEWER_COMMENTS_PREFIX}.byPerson`)}
      data={options}
      value={value}
      allowDeselect={false}
      onChange={(next) => onChange(next ?? ALL_COMMENTERS)}
      renderOption={({ option }) => {
        const person = personByKey.get(option.value);
        return (
          <Group gap="xs" wrap="nowrap">
            {person && (
              <ColorSwatch
                color={`var(--mantine-color-${person.color}-6)`}
                size={10}
              />
            )}
            <Text fz="caption_l" c={person?.past ? 'dimmed' : undefined}>
              {option.label}
            </Text>
            {person?.past && (
              <Badge variant="light" color="gray" tt="none" size="sm">
                {t(`${WORKFLOW}.personState.${person.past}`)}
              </Badge>
            )}
          </Group>
        );
      }}
      size="sm"
      w={{ base: '100%', sm: rem(220) }}
      comboboxProps={{ width: 'max-content', position: 'bottom-start' }}
      styles={{ dropdown: { maxWidth: 'calc(100vw - 2rem)' } }}
      data-testid="person-filter"
    />
  );
}
