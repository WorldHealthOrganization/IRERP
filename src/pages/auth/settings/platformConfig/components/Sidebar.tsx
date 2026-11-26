import { PROTOCOl_FIELDS } from '@/constants/protocolFields';
import { PROTOCOl_SETTINGS_FIELD } from '@/constants/protocolSettingsField';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import {
  AUTH_PROTOCOL_FIELD_SETTINGS,
  AUTH_PROTOCOL_SETTINGS,
  AUTH_SETTINGS_DEGREE,
  AUTH_SETTINGS_DEPARTMENT,
  AUTH_SETTINGS_DESIGNATION,
  AUTH_SETTINGS_EXPERTISE,
  AUTH_SETTINGS_INSTITUTION,
  AUTH_SETTINGS_INSTITUTIONS_TYPE,
  AUTH_SETTINGS_TRANING_CERTIFICATES,
} from '@/route-names';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useTranslation from '@hooks/useTranslation';
import {
  Collapse,
  Container,
  Flex,
  Group,
  rem,
  ScrollArea,
  Stack,
  Tabs,
  Text,
} from '@mantine/core';
import {
  IconArticle,
  IconChevronDown,
  IconChevronRight,
  IconFileDescription,
  IconSettings,
  IconUser,
} from '@tabler/icons-react';
import { ReactNode, useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

type SidebarProps = {
  children: ReactNode;
};
const Sidebar = ({ children }: SidebarProps) => {
  const { t } = useTranslation();
  const settings = usePlatformSettings();
  const location = useLocation();

  const pathname = location.pathname;
  const query = new URLSearchParams(location.search);
  const queryType = query.get('type');

  const activeTab = pathname + (queryType ? `?type=${queryType}` : '');

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 300;
    }
  });

  const menu = [
    {
      title: 'Global Configuration',
      icon: <IconSettings size={24} color="gray" />,
      items: [
        { label: 'Branding', route: '/auth/platform-settings' },
        {
          label: 'General Settings',
          route: '/auth/platform-settings/general-setting',
        },

        {
          label: 'Notifications & Emails',
          route: '/auth/platform-settings/notification-email',
        },
        {
          label: settings.settings?.erc_name
            ? t('platformConfiguration.ircLabel', {
                IRC: settings.settings?.erc_name,
              })
            : t('platformConfiguration.ircLabel', { IRC: 'IRC' }),
          route: '/auth/platform-settings/irc-approval',
        },
        {
          label: 'Dynamic Notification',
          route: '/auth/platform-settings/dynamic-notification',
        },
      ],
    },
    {
      title: 'IRC Registration Fields',
      icon: <IconArticle color="gray" />,
      items: [
        { label: 'Degree', route: AUTH_SETTINGS_DEGREE },
        { label: 'Technical Expertise', route: AUTH_SETTINGS_EXPERTISE },
        { label: 'Institution Type', route: AUTH_SETTINGS_INSTITUTIONS_TYPE },
        {
          label: 'Training Certificate',
          route: AUTH_SETTINGS_TRANING_CERTIFICATES,
        },
        { label: 'Institutions', route: AUTH_SETTINGS_INSTITUTION },
        { label: 'Department', route: AUTH_SETTINGS_DEPARTMENT },
        { label: 'Designation', route: AUTH_SETTINGS_DESIGNATION },
        {
          label: 'Accrediting Agencies',
          route: '/auth/platform-settings/fields/accrediating-agencies',
        },
      ],
    },
    {
      title: 'Protocol Settings',
      icon: <IconArticle color="gray" />,
      items: [
        {
          label: 'General Settings',
          route: '/auth/platform-settings/protocol-setting',
        },
        //! Temp commented as per discussion with team
        // {
        //   label: 'NPR Protocol Fee Settings',
        //   route: '/auth/platform-settings/payment-setting',
        // },
        // {
        //   label: 'USD Protocol Fee Settings',
        //   route: '/auth/platform-settings/usd-payment-setting',
        // },
        ...PROTOCOl_SETTINGS_FIELD.map((field) => ({
          label: t(field.title),
          route: AUTH_PROTOCOL_FIELD_SETTINGS.replace(
            ':setting',
            `${field.id}`,
          ),
        })),
        {
          label: 'Sponsor Registry',
          route: '/auth/platform-settings/protocol-field/sponsor-registry',
        },
      ],
    },
    {
      title: 'Protocol Submission Fields',
      icon: <IconArticle color="gray" />,
      items: PROTOCOl_FIELDS.map((field) => ({
        label: t(field.title),
        route: `${AUTH_PROTOCOL_SETTINGS}?type=${field.id}`,
      })),
    },
    {
      items: [
        {
          label: 'User Management',
          route: '/auth/platform-settings/user-management',
          icon: <IconUser color="gray" />,
        },
      ],
    },
    {
      title: 'Legal Page',
      icon: <IconFileDescription color="gray" />,
      items: [
        {
          label: 'Privacy Policy ',
          route: '/auth/platform-settings/cms-pages/privacy_policy',
        },
        {
          label: 'Terms of Use ',
          route: '/auth/platform-settings/cms-pages/terms_and_conditions',
        },
      ],
    },
    {
      items: [
        {
          label: 'Audit Logs',
          route: '/auth/platform-settings/audit-log',
          icon: <IconFileDescription color="gray" />,
        },
      ],
    },
  ];

  const findOpenSection = () => {
    return menu.findIndex((section) =>
      section.items?.some((item) => {
        const isProtocolField = item.route.includes('protocol-field');
        if (isProtocolField) {
          const itemType = new URLSearchParams(item.route.split('?')[1]).get(
            'type',
          );
          return itemType === queryType;
        }
        return item.route === pathname;
      }),
    );
  };

  const [openIndex, setOpenIndex] = useState<number | null>(() =>
    findOpenSection(),
  );

  useEffect(() => {
    setOpenIndex(findOpenSection());
  }, [pathname, queryType]);

  const toggleSection = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <Container
      size="xxxl"
      p={rem(24)}
      h="calc(100vh - 108px)"
      bg="white"
      style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden' }}
      w="100%"
    >
      <Flex direction="row" w="100%" h="100%">
        <Tabs
          orientation="vertical"
          variant="pills"
          value={activeTab}
          styles={{
            tab: {
              width: '100%',
              borderRadius: rem(6),
              textAlign: 'left',
            },
            tabLabel: { width: '100%' },
          }}
        >
          <Tabs.List>
            <ScrollArea w={260} style={{ maxHeight: 'calc(100vh - 150px)' }}>
              {menu.map((section, idx) => (
                <Stack key={idx} gap={0} w={rem(250)}>
                  {section.title && (
                    <Group
                      gap={4}
                      onClick={() => toggleSection(idx)}
                      py={6}
                      style={{ cursor: 'pointer' }}
                    >
                      {section.icon}
                      <Text size="sm" fw={500}>
                        {section.title}
                      </Text>
                      {openIndex === idx ? (
                        <IconChevronDown size={16} />
                      ) : (
                        <IconChevronRight size={16} />
                      )}
                    </Group>
                  )}

                  <Collapse in={section.title ? openIndex === idx : true}>
                    <Stack gap={0} ml={section.title ? rem(16) : 0}>
                      {section.items.map((item) => {
                        const isActive =
                          item.route === activeTab ||
                          (item.route.includes('protocol-field') &&
                            item.route ===
                              `${AUTH_PROTOCOL_SETTINGS}?type=${queryType}`);

                        return (
                          <NavLink
                            key={item.route}
                            to={item.route}
                            style={{ textDecoration: 'none' }}
                          >
                            <Tabs.Tab
                              value={item.route}
                              px={0}
                              style={{
                                color: isActive ? 'black' : 'gray',
                                backgroundColor: isActive
                                  ? '#f1f1f1'
                                  : 'transparent',
                                borderRadius: rem(6),
                              }}
                            >
                              <Group gap={4} px={rem(5)}>
                                {'icon' in item && item.icon}
                                <Text size="sm" fw={500}>
                                  {item.label}
                                </Text>
                              </Group>
                            </Tabs.Tab>
                          </NavLink>
                        );
                      })}
                    </Stack>
                  </Collapse>
                </Stack>
              ))}
            </ScrollArea>
          </Tabs.List>
        </Tabs>
        <Stack style={{ flex: 1, minWidth: 0 }} gap={0}>
          {children}
        </Stack>
      </Flex>
    </Container>
  );
};

export default Sidebar;
