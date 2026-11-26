import { Button, Grid, HoverCard, Text, useMantineTheme } from '@mantine/core';
import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react';

const IrcMembershipValidation = () => {
  const theme = useMantineTheme();
  const membershipValidation = {
    gender_representation: {
      description: 'Gender Representation',
      errors: ['At least 1 female representative is required'],
      is_valid: false,
    },
    maximum_roles: {
      description: 'Maximum Roles',
      errors: [
        'Odd number of members are required',
        'There must be exactly 1 admin',
        'There must be exactly 1 chairperson',
      ],
      is_valid: false,
    },
    members_count: {
      description: 'At least 7 members',
      errors: ['At least 7 members are required'],
      is_valid: false,
    },
    non_affiliated_member: {
      description: 'Non-Affiliated Members',
      errors: ['At least one Non-Affiliated member is required'],
      is_valid: false,
    },
    odd_number: {
      description: 'Odd Numbers of Members',
      errors: [
        'Odd number of members are required',
        'There must be exactly 1 admin',
        'There must be exactly 1 chairperson',
      ],
      is_valid: false,
    },
    required_roles: {
      description: 'Required Roles',
      errors: [
        'There must be at least one admin, chairperson, secretary, and a member',
      ],
      is_valid: false,
    },
  };
  return (
    <Grid
      p="sm"
      style={{
        border: '1px solid var(--mantine-color-gray-3)',
        borderRadius: theme.radius.xl,
      }}
    >
      {Object.entries(membershipValidation || {}).map(([key, validation]) => (
        <Grid.Col span={4} key={key}>
          <HoverCard width={200} shadow="md">
            <HoverCard.Target>
              <Button
                color={validation.is_valid ? 'green' : 'red'}
                variant="light"
                fw={500}
                size="compact-xs"
                leftSection={
                  validation.is_valid ? (
                    <IconCircleCheck size={14} stroke={2} />
                  ) : (
                    <IconAlertTriangle size={14} stroke={2} />
                  )
                }
              >
                {validation.description}
              </Button>
            </HoverCard.Target>

            <HoverCard.Dropdown>
              <Text fz="sm">{validation.description}</Text>
              {Array.isArray(validation.errors) &&
                validation.errors.map((error, i) => (
                  <Text key={i} fz="xs" c="dimmed">
                    {error}
                  </Text>
                ))}
            </HoverCard.Dropdown>
          </HoverCard>
        </Grid.Col>
      ))}
    </Grid>
  );
};

export default IrcMembershipValidation;
