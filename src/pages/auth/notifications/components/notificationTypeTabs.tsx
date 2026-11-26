import { IResponse } from '@/interface/api.interface';
import {
  INotificationCategory,
  INotificationFilters,
} from '@/interface/notification.interface';
import useFetch from '@hooks/useFetch';
import useFilter from '@hooks/useFilter';
import { Badge, ScrollArea, Tabs } from '@mantine/core';
import { useMemo } from 'react';
import { NOTIFICATION_CATEGORIES_URL } from '../notifications.constants';

const ALL = 'all';

/**
 * Within the chosen category, one tab per event type the user has (e.g.
 * "Reviewer review completed", "Asst. Secretary review completed"), with the
 * unread count. Hidden when no category is chosen: every notification already
 * shows its event as a badge.
 */
export default function NotificationTypeTabs() {
  const { filters, setFilters } = useFilter<INotificationFilters>();

  // Same query as the category filter, so this reads the cached response
  const categories = useFetch<'get', IResponse<INotificationCategory[]>>(
    NOTIFICATION_CATEGORIES_URL,
    'get',
  );

  const tabs = useMemo(() => {
    const merged = new Map<string, { values: string[]; unread: number }>();
    (categories.data?.data ?? [])
      .filter((category) => category.value === filters?.category)
      .flatMap((category) => category.events ?? [])
      .forEach((event) => {
        const entry = merged.get(event.label) ?? { values: [], unread: 0 };
        entry.values.push(event.value);
        entry.unread += event.unread_count;
        merged.set(event.label, entry);
      });
    return Array.from(merged, ([label, entry]) => ({
      value: entry.values.join(','),
      label,
      unread: entry.unread,
    }));
  }, [categories.data?.data, filters?.category]);

  if (!filters?.category || tabs.length === 0) return null;

  return (
    <ScrollArea type="auto" scrollbarSize={6} offsetScrollbars>
      <Tabs
        value={filters?.notification_type || ALL}
        onChange={(value) =>
          setFilters({
            notification_type: value === ALL ? '' : (value ?? ''),
          })
        }
        data-testid="notification-type-tabs"
      >
        <Tabs.List className="flex-nowrap">
          <Tabs.Tab value={ALL}>All</Tabs.Tab>
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.label}
              value={tab.value}
              className="whitespace-nowrap"
              rightSection={
                tab.unread > 0 && (
                  <Badge size="xs" variant="light" color="red" circle>
                    {tab.unread}
                  </Badge>
                )
              }
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
    </ScrollArea>
  );
}
