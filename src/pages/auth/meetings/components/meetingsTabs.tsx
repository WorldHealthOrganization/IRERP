import { Card, ScrollArea, SegmentedControl } from '@mantine/core';
import { useNavigate, useParams } from 'react-router-dom';

export default function MeetingsTabs() {
  const { ircId, type } = useParams<{ ircId: string; type?: string }>();
  const navigate = useNavigate();

  // Set default type if type is not in the URL (i.e., first load)
  const activeType = type ?? 'schedule';

  // Handle SegmentedControl change
  const handleTabChange = (newType: string) => {
    navigate(`/auth/meeting/${ircId}/${newType}`, { replace: true });
  };

  return (
    <Card p={0} radius="xl" className="!shadow-none" bg="none">
      <ScrollArea
        type="auto"
        scrollbarSize={6}
        offsetScrollbars
        scrollHideDelay={500}
      >
        <div
          style={{
            display: 'inline-flex',
            minWidth: '100%',
            gap: 8,
          }}
        >
          <SegmentedControl
            size="lg"
            value={activeType} // Make the control reflect the current URL `type`
            onChange={handleTabChange} // Change the URL when user clicks a tab
            data={[
              { label: 'Scheduled Meetings', value: 'schedule' },
              { label: 'Completed Meetings', value: 'completed' },
            ]}
            classNames={{
              root: '!p-1 !rounded-[var(--mantine-radius-xl)] !bg-[var(--mantine-color-gray-1)] !border-0 !shadow-none',
              indicator:
                '!rounded-[var(--mantine-radius-xl)] overflow-hidden shadow-none',
              control: 'before:hidden',
            }}
            fullWidth
            styles={{
              root: {
                flexGrow: 1,
                minWidth: 'max-content',
              },
            }}
          />
        </div>
      </ScrollArea>
    </Card>
  );
}
