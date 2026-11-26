import { IResponse } from '@/interface/api.interface';
import { EDIT_PROFILE_ROUTE } from '@/route-names';
import { BankDetails } from '@/validations/user.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Alert,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Loader,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBuildingBank,
  IconEye,
  IconEyeOff,
  IconInfoCircleFilled,
  IconPlus,
} from '@tabler/icons-react';
import { Link } from 'react-router-dom';

const T_KEY = 'completeProfile.steps.bankDetails';

type TBankDetail = Partial<Omit<BankDetails, 'add_bank_details'>>;

/**
 * Bank details of the current user (no profileId) or of the given profile.
 * Other profiles return 403 unless the viewer is allowed (e.g. a secretary
 * viewing a reviewer of their IRC), so failures are not retried.
 */
export const useBankDetails = (profileId?: ID, enabled = true) =>
  useFetch<'get', IResponse<TBankDetail>>(
    profileId
      ? `/profiles/${profileId}/bank-details/`
      : '/profiles/bank-details/',
    'get',
    { enabled, retry: false },
  );

/** Hide all but the last 4 characters, e.g. 0123456789 -> ••••••6789. */
export const maskValue = (value: string) => value.replace(/.(?=.{4})/g, '•');

/**
 * Bank account section of the profile view page.
 * Without profileId it shows the current user's own bank details; with it,
 * it shows that profile's (only rendered for users allowed to view them).
 */
const BankDetailsView = ({ profileId }: { profileId?: ID }) => {
  const { t } = useTranslation();
  const [revealed, { toggle: toggleRevealed }] = useDisclosure(false);
  const bankDetails = useBankDetails(profileId);
  const data = bankDetails.data?.data;

  const fields = [
    { label: `${T_KEY}.accountHolderName`, value: data?.account_holder_name },
    { label: `${T_KEY}.bankName`, value: data?.bank_name },
    { label: `${T_KEY}.branchName`, value: data?.branch_name },
    {
      label: `${T_KEY}.accountNumber`,
      value: data?.account_number,
      sensitive: true,
    },
    {
      label: `${T_KEY}.accountType`,
      value: data?.account_type
        ? t(`${T_KEY}.accountTypes.${data.account_type}`)
        : undefined,
    },
    { label: `${T_KEY}.panNumber`, value: data?.pan_number, sensitive: true },
  ];

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={6}>
          <Translation tkey={'userProfile.sectionTitle.bank_details'} />
        </Title>
        {data?.account_number && (
          <ActionIcon
            variant="subtle"
            color="gray"
            data-testid="bank-details-reveal"
            aria-label={t(
              revealed
                ? 'userProfile.hide_bank_details'
                : 'userProfile.show_bank_details',
            )}
            onClick={toggleRevealed}
          >
            {revealed ? <IconEyeOff size={18} /> : <IconEye size={18} />}
          </ActionIcon>
        )}
      </Group>
      <Divider my={4} />
      {bankDetails.isLoading ? (
        <Loader size="sm" />
      ) : data?.account_number ? (
        <Stack gap="sm">
          {/* Own profile only: the text speaks to the reviewer ("your review work") */}
          {!profileId && (
            <Alert
              color="blue"
              fz="body_s"
              icon={<IconInfoCircleFilled />}
              data-testid="bank-details-disclaimer"
            >
              <Text fz="caption_l">
                <Translation tkey={`${T_KEY}.disclaimer`} />
              </Text>
            </Alert>
          )}
          <Card radius="xl" bg="#F9F9F9" p={14} data-testid="bank-details-view">
            <Grid gutter={16}>
              {fields.map((field) => (
                <Grid.Col key={field.label} span={{ base: 12, xs: 6 }}>
                  <Stack gap={0}>
                    <Text fz="caption_l" fw={500}>
                      <Translation tkey={field.label} />
                    </Text>
                    <Text c="dimmed" fz="body_s" fw={400}>
                      {field.value && field.sensitive && !revealed
                        ? maskValue(field.value)
                        : field.value || '-'}
                    </Text>
                  </Stack>
                </Grid.Col>
              ))}
            </Grid>
          </Card>
        </Stack>
      ) : (
        <Card radius="xl" bg="#F9F9F9" p={24} data-testid="bank-details-empty">
          <Stack align="center" gap="xs">
            <ThemeIcon size={48} radius="100%" variant="light" color="gray">
              <IconBuildingBank size={24} stroke={1.5} />
            </ThemeIcon>
            <Text fz="body_m" fw={600}>
              <Translation tkey={'userProfile.bank_details_not_added'} />
            </Text>
            {!profileId && (
              <>
                <Text c="dimmed" fz="caption_l" ta="center" maw={360}>
                  <Translation tkey={`${T_KEY}.description`} />
                </Text>
                <Button
                  mt="xs"
                  variant="default"
                  fz="caption_l"
                  fw="500"
                  leftSection={<IconPlus size={18} />}
                  component={Link}
                  to={EDIT_PROFILE_ROUTE.replace(':step', 'bank-details')}
                  data-testid="add-bank-details-button"
                >
                  <Translation tkey={'userProfile.add_bank_details'} />
                </Button>
              </>
            )}
          </Stack>
        </Card>
      )}
    </Stack>
  );
};

export default BankDetailsView;
