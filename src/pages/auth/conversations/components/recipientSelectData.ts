import { IRecipientOption } from '@/interface/conversation.interface';

const GROUP_LABELS: Record<IRecipientOption['group'], string> = {
  research_team: 'Research team',
  reviewer: 'Reviewers',
  irc: 'IRC',
};

/**
 * Grouped select data. The Secretariat sees names next to the role so it can
 * pick the right reviewer; messages still show the role only.
 */
export function recipientSelectData(options: IRecipientOption[]) {
  const groups = new Map<string, { value: string; label: string }[]>();
  const seen = new Set<string>();
  options.forEach((option) => {
    // Mantine selects crash on duplicate values
    if (seen.has(option.key)) return;
    seen.add(option.key);
    const group = GROUP_LABELS[option.group];
    const label = option.name
      ? `${option.label} – ${option.name}`
      : option.label;
    groups.set(group, [
      ...(groups.get(group) ?? []),
      { value: option.key, label },
    ]);
  });
  return Array.from(groups, ([group, items]) => ({ group, items }));
}
