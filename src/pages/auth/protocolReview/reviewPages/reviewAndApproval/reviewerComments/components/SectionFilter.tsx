import { routeStepsKebab } from '@/constants/protocols';
import { IProtocolComment } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { rem, Select } from '@mantine/core';
import { useCommentTabTitle } from '../../components/CommentList';
import { ALL_SECTIONS, REVIEWER_COMMENTS_PREFIX } from '../constants';
import { countComments } from '../utils/commenters.utils';

interface ISectionFilterProps {
  groups: IProtocolComment[];
  value: string;
  onChange: (value: string) => void;
}

export default function SectionFilter({
  groups,
  value,
  onChange,
}: ISectionFilterProps) {
  const { t } = useTranslation();
  const tabTitle = useCommentTabTitle();

  const counts = new Map(groups.map((g) => [g.tab, g.comments.length]));
  const otherTabs = groups
    .map((g) => g.tab)
    .filter((tab) => !routeStepsKebab.includes(tab));
  const options = [
    {
      value: ALL_SECTIONS,
      label: `${t(`${REVIEWER_COMMENTS_PREFIX}.allSections`)} (${countComments(groups)})`,
    },
    ...routeStepsKebab.map((tab, index) => ({
      value: tab,
      label: `${index + 1} · ${tabTitle(tab)} (${counts.get(tab) ?? 0})`,
      disabled: !counts.get(tab),
    })),
    ...otherTabs.map((tab) => ({
      value: tab,
      label: `${tabTitle(tab)} (${counts.get(tab) ?? 0})`,
    })),
  ];

  return (
    <Select
      label={t(`${REVIEWER_COMMENTS_PREFIX}.bySection`)}
      data={options}
      value={value}
      allowDeselect={false}
      onChange={(next) => onChange(next ?? ALL_SECTIONS)}
      size="sm"
      w={{ base: '100%', sm: rem(200) }}
      comboboxProps={{ width: 'max-content', position: 'bottom-start' }}
      maxDropdownHeight={320}
      styles={{
        dropdown: { maxWidth: 'calc(100vw - 2rem)' },
        option: { fontSize: 'var(--mantine-font-size-caption_l)' },
      }}
      data-testid="section-filter"
    />
  );
}
