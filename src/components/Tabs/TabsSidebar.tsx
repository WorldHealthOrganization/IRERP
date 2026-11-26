import useTranslation from '@hooks/useTranslation';
import { Stack, Tabs, TabsListProps, TabsProps, Text } from '@mantine/core';

interface SidebarTabsProps<T extends string> {
  value: string;
  onChange: (value: string | null) => void;
  tabList: string[];
  tabsTitle?: Record<T, string>;
  tabsProps?: TabsProps;
  tabsListProps?: Omit<TabsListProps, 'children'>;
  disableTab?: string[];
  renderTabSuffix?: (tab: string) => React.ReactNode;
}

export default function TabsSidebar<T extends string>({
  value,
  onChange,
  tabList,
  tabsTitle,
  tabsProps,
  tabsListProps,
  disableTab = [],
  renderTabSuffix,
}: SidebarTabsProps<T>) {
  const { t } = useTranslation();

  return (
    <>
      <Tabs
        value={value}
        onChange={onChange}
        orientation="vertical"
        variant="pills"
        color="gray.1"
        classNames={{
          root: 'h-full overflow-y-auto',
          tab: 'text-black',
        }}
        {...tabsProps}
      >
        <Tabs.List w="100%" {...tabsListProps}>
          <Stack w="100%">
            {tabList?.map((tab, i) => (
              <Tabs.Tab key={i} value={tab} disabled={disableTab.includes(tab)}>
                <>
                  <Text
                    size="sm"
                    style={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      minWidth: 0,
                    }}
                  >
                    {tabsTitle ? t(tabsTitle[tab as T]) : tab}
                  </Text>
                  {renderTabSuffix?.(tab)}
                </>
              </Tabs.Tab>
            ))}
          </Stack>
        </Tabs.List>
      </Tabs>
    </>
  );
}
