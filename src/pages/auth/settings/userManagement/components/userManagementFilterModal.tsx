import { formatInstitutionName } from '@utils/irc.utils';
import { IListReponse } from '@/interface/api.interface';
import { TechExpertise } from '@/validations/expertise.validations';
import { Institute } from '@/validations/institutes.validation';
import { Training } from '@/validations/traning.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Button,
  ComboboxData,
  Divider,
  Flex,
  Grid,
  Radio,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { DrawerFiltersType, FilterType } from '../userManagement.types';
import IRCRoleFilters from './ircRoleFilters';
import StatusFilters from './statusFilter';

interface userManagementModalProps {
  filters: Partial<FilterType>;
  setFilters: (filters: Partial<FilterType>) => void;
  closeDrawer: () => void;
}

const parseFilterArrayParams = (value: unknown): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return value.trim() ? value.split(',') : [];
  return [];
};

/**
 ** User Management Filter Component
 */
export default function UserManagementFilterModal({
  closeDrawer,
  filters,
  setFilters,
}: userManagementModalProps) {
  const [localFilters, setLocalFilters] = useState<DrawerFiltersType>(() => ({
    platform_role: filters?.platform_role || '',
    status: filters?.status || '',
    institutions: parseFilterArrayParams(filters?.institutions) || [],
    irc_role: filters?.irc_role || [],
    technical_expertise:
      parseFilterArrayParams(filters?.technical_expertise) || [],
    training: parseFilterArrayParams(filters?.training) || [],
  }));

  const tech_expertise_data = useFetch<'get', IListReponse<TechExpertise>>(
    '/technical-expertises',
    'get',
  );

  const training_data = useFetch<'get', IListReponse<Training>>(
    '/training-certificates',
    'get',
  );
  const institute_data = useFetch<'get', IListReponse<Institute>>(
    '/institutions',
    'get',
  );
  const institute_options: ComboboxData = useMemo(
    () =>
      institute_data.data?.data.results?.map((ins) => ({
        label: formatInstitutionName(ins.name as string, ins.city as string),
        value: String(ins.id),
      })) || [],
    [institute_data.data?.data.results],
  );

  const tech_expertise_options = useMemo(
    () =>
      tech_expertise_data.data?.data.results?.map((tech) => ({
        label: tech.name,
        value: String(tech.id),
      })) || [],
    [tech_expertise_data.data?.data.results],
  );
  const training_options: ComboboxData = useMemo(
    () =>
      training_data.data?.data.results?.map((training) => ({
        label: training.label as string,
        value: String(training.id),
      })) || [],
    [training_data.data?.data.results],
  );

  const theme = useMantineTheme();

  return (
    <>
      <Flex justify="space-between" align="center">
        <Text fz="body_l" fw={500}>
          Filters
        </Text>

        <ActionIcon
          variant="light"
          size={'xs'}
          radius={'lg'}
          top={'-8px'}
          onClick={closeDrawer}
        >
          <IconX color="gray" />
        </ActionIcon>
      </Flex>
      <Divider my="xs" />
      <StatusFilters setFilters={setLocalFilters} filters={localFilters} />
      <Stack mb="md">
        <FormElements<'radiogroup'>
          id="roles"
          type="radiogroup"
          label="Platform Role"
          color="black"
          value={localFilters.platform_role}
          onChange={(value) =>
            setLocalFilters((prev) => ({
              ...prev,
              platform_role: value,
            }))
          }
        >
          <Stack>
            <Radio
              variant="outline"
              color="black"
              size="sm"
              value="super_admin"
              label="Super Admin"
              styles={{
                radio: {
                  borderRadius: theme.radius.md,
                },
              }}
            />
            <Radio
              size="sm"
              color="black"
              value="user"
              label="User"
              variant="outline"
              styles={{
                radio: {
                  borderRadius: theme.radius.md,
                },
              }}
            />
          </Stack>
        </FormElements>
      </Stack>
      <FormElements<'multi-select'>
        id="institutions"
        mb="sm"
        type="multi-select"
        leftSection={<IconSearch size={18} />}
        label="Institutions"
        searchable={true}
        labelProps={{
          style: {
            fontSize: theme.fontSizes.caption_l,
            fontWeight: 500,
          },
        }}
        placeholder="Search for institutions.."
        data={institute_options}
        classNames={{
          pillsList: 'custom-pillsList-override',
        }}
        styles={(theme) => {
          return {
            pill: {
              backgroundColor: theme.colors.blue[1],
              color: theme.colors.blue[10],
            },

            inputField: {
              display: 'block',
            },
            input: {
              backgroundColor: theme.colors.gray[0],
            },
          };
        }}
        value={localFilters.institutions}
        onChange={(value) =>
          setLocalFilters((prev) => ({
            ...prev,
            institutions: value,
          }))
        }
      />
      <IRCRoleFilters setFilters={setLocalFilters} filters={localFilters} />
      <FormElements<'multi-select'>
        id="technical_expertise"
        type="multi-select"
        mb="sm"
        leftSection={<IconSearch size={18} />}
        label="Technical Expertise"
        value={localFilters.technical_expertise}
        searchable={true}
        labelProps={{
          style: {
            fontSize: theme.fontSizes.caption_l,
            fontWeight: 500,
          },
        }}
        placeholder="Select Technical Expertise"
        data={tech_expertise_options}
        classNames={{
          pillsList: 'custom-pillsList-override',
        }}
        styles={(theme) => {
          return {
            pill: {
              backgroundColor: theme.colors.blue[1],
              color: theme.colors.blue[10],
            },

            inputField: {
              display: 'block',
            },
            input: {
              backgroundColor: theme.colors.gray[0],
            },
          };
        }}
        onChange={(value) =>
          setLocalFilters((prev) => ({
            ...prev,
            technical_expertise: value,
          }))
        }
      />
      <FormElements<'multi-select'>
        id="training"
        type="multi-select"
        mb="sm"
        value={localFilters.training}
        leftSection={<IconSearch size={18} />}
        label="Trainings"
        searchable={true}
        labelProps={{
          style: {
            fontSize: theme.fontSizes.caption_l,
            fontWeight: 500,
          },
        }}
        placeholder="Select Training Certificates"
        data={training_options}
        classNames={{
          pillsList: 'custom-pillsList-override',
        }}
        styles={(theme) => {
          return {
            pill: {
              backgroundColor: theme.colors.blue[1],
              color: theme.colors.blue[10],
            },

            inputField: {
              display: 'block',
            },
            input: {
              backgroundColor: theme.colors.gray[0],
            },
          };
        }}
        onChange={(value) =>
          setLocalFilters((prev) => ({
            ...prev,
            training: value,
          }))
        }
      />
      <Divider my="xs" />
      <Grid>
        <Grid.Col span={6}>
          <Button
            variant="subtle"
            bg="transparent"
            fullWidth
            onClick={() => {
              setLocalFilters({
                platform_role: '',
                status: '',
                institutions: [],
                irc_role: [],
                technical_expertise: [],
                training: [],
              });
              setFilters({
                role: '',
                member: '',
                platform_role: '',
                status: '',
                irc_role: [],
                institutions: [],
                technical_expertise: [],
                training: [],
              });
            }}
          >
            Clear
          </Button>
        </Grid.Col>
        <Grid.Col span={6}>
          <Button
            variant="default"
            bg="black"
            c="white"
            onClick={() => {
              // const cleaned = getCleanedFilters(localFilters);
              setFilters(localFilters);
              closeDrawer();
            }}
          >
            Apply Filters
          </Button>
        </Grid.Col>
      </Grid>
    </>
  );
}
