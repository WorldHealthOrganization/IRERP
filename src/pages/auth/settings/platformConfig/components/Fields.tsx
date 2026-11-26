import { AUTH_SETTINGS_FIELDS } from '@/route-names';
import {
  Box,
  Button,
  Divider,
  rem,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  IconBook,
  IconBuilding,
  IconBuildingCommunity,
  IconIdBadge,
  IconSchool,
  IconTools,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const menus = [
  { label: 'Degree', route: 'degree', icon: <IconSchool /> },
  { label: 'Department', route: 'department', icon: <IconBuilding /> },
  { label: 'Designation', route: 'designation', icon: <IconIdBadge /> },
  {
    label: 'Institution Type',
    route: 'institutions-type',
    icon: <IconBuildingCommunity />,
  },
  {
    label: 'Technical Expertises',
    route: 'technical-expertises',
    icon: <IconTools />,
  },
  { label: 'Institutions', route: 'institutions', icon: <IconBook /> },
  {
    label: 'Accrediting Agency',
    route: 'accrediating-agencies',
    icon: <IconBook />,
  },
];

const Fields = () => {
  const navigate = useNavigate();
  const handleRoute = (route: string) => {
    const updatedRoute = AUTH_SETTINGS_FIELDS + route;
    navigate(updatedRoute);
  };

  return (
    <Sidebar>
      <Stack w={rem(900)}>
        <Title order={5} fw={600}>
          Fields Settings
        </Title>
        <Divider my="lg" />
        <SimpleGrid cols={2}>
          {menus.map((menu) => (
            // `group` + `group-hover:underline`: underline the label while the
            // card is hovered, in CSS (a hook can't be called in .map())
            <Box key={menu.label} maw={600} className="group">
              <Button
                w="fit-content"
                variant="transparent"
                leftSection={menu.icon}
                onClick={() => handleRoute(menu.route)}
              >
                <Text className="no-underline group-hover:underline">
                  {menu.label}
                </Text>
              </Button>
            </Box>
          ))}
        </SimpleGrid>
      </Stack>
    </Sidebar>
  );
};

export default Fields;
