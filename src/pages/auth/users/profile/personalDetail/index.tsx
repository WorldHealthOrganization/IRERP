import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import { Card, Divider, Grid, Stack, Text, Title } from '@mantine/core';
import dayjs from 'dayjs';
import GovIDAndSignatureView from './components/GovIDAndSignatureView';

const PersonalDetail = ({ userData }: { userData: TUser }) => {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <Stack>
      <Title order={6}>
        <Translation tkey={'userProfile.sectionTitle.personal_details'} />
      </Title>
      <Divider my={4} />
      <Grid gutter={16}>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.full_name'} />
            </Text>
            <Text c="dimmed" fz="body_s" fw={400}>
              {userData?.first_name +
                ' ' +
                (userData?.middle_name ? userData?.middle_name + ' ' : '') +
                userData?.last_name}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.email'} />
            </Text>
            <Text c="dimmed" fz="body_s" fw={400}>
              {userData?.email ?? '-'}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.sex'} />
            </Text>
            <Text
              c="dimmed"
              fz="body_s"
              fw={400}
              style={{ textTransform: 'capitalize' }}
            >
              {userData?.gender ?? '-'}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.phone'} />
            </Text>
            <Text c="dimmed" fz="body_s" fw={400}>
              {userData?.phone_number ?? '-'}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.date_of_birth'} />
            </Text>
            <Text c="dimmed" fz="body_s" fw={400}>
              {userData.date_of_birth
                ? dayjs(userData.date_of_birth).format(dateFormat)
                : '-'}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6 }}>
          <Stack gap={0}>
            <Text fz="caption_l" fw={500}>
              <Translation tkey={'userProfile.label.nationality'} />
            </Text>
            <Text c="dimmed" fz="body_s" fw={400}>
              {userData?.nationality ?? '-'}
            </Text>
          </Stack>
        </Grid.Col>
      </Grid>
      <Stack mt={14} gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation tkey={'userProfile.sectionSubTitle.current_address'} />
        </Text>
        <Card radius="xl" bg="#F9F9F9" p={14}>
          <Grid gutter={16}>
            <Grid.Col span={12}>
              <Stack gap={0}>
                <Text fz="caption_l" fw={500}>
                  <Translation tkey={'userProfile.label.country'} />
                </Text>
                <Text c="dimmed" fz="body_s" fw={400}>
                  {userData?.address?.temporary?.country ?? '-'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fz="caption_l" fw={500}>
                  <Translation tkey={'userProfile.label.state'} />
                </Text>
                <Text c="dimmed" fz="body_s" fw={400}>
                  {userData?.address?.temporary?.state ?? '-'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fz="caption_l" fw={500}>
                  <Translation tkey={'userProfile.label.district'} />
                </Text>
                <Text c="dimmed" fz="body_s" fw={400}>
                  {userData?.address?.temporary?.city ?? '-'}
                </Text>
              </Stack>
            </Grid.Col>
            <Grid.Col span={6}>
              <Stack gap={0}>
                <Text fz="caption_l" fw={500}>
                  <Translation tkey={'userProfile.label.address'} />
                </Text>
                <Text c="dimmed" fz="body_s" fw={400}>
                  {userData?.address?.temporary?.street_address ?? '-'}
                </Text>
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>
        <GovIDAndSignatureView data={userData} />
      </Stack>
    </Stack>
  );
};

export default PersonalDetail;
