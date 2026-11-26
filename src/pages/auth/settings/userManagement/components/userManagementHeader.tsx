import { Divider, Stack, Text } from '@mantine/core';

const UserManagementHeader = () => {
  return (
    <>
      <Stack gap={0}>
        <Text fz={'body_m'} fw={500}>
          User Management
        </Text>
        <Text fz={'caption_l'} fw={400} c={'dimmed'}>
          Manage users and user access
        </Text>
      </Stack>
      <Divider />
    </>
  );
};

export default UserManagementHeader;
