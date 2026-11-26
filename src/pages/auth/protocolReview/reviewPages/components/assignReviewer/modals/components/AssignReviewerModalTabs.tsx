import { SegmentedControl } from '@mantine/core';

export default function AssignReviewerModalTabs({
  selectedType,
  setSelectedType,
  resetFilters,
}: {
  selectedType: 'irc' | 'external';
  setSelectedType: (val: 'irc' | 'external') => void;
  resetFilters: () => void;
}) {
  return (
    <>
      <SegmentedControl
        value={selectedType}
        onChange={(val) => {
          const newType = val as 'irc' | 'external';
          setSelectedType(newType);
          resetFilters();
        }}
        data={[
          { label: 'IRC Member', value: 'irc' },
          { label: 'External Reviewer', value: 'external' },
        ]}
        w="50%"
      />
    </>
  );
}
