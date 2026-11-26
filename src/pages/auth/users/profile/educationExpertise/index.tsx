import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Badge,
  Card,
  Divider,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { IconFileDescription } from '@tabler/icons-react';
import Publication from './components/Publication';

const EducationExpertise = ({ userData }: { userData: TUser }) => {
  const theme = useMantineTheme();

  return (
    <Stack>
      <Title order={6}>
        <Translation tkey={'userProfile.sectionTitle.education_expertise'} />
      </Title>
      <Divider my={4} />
      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation
            tkey={
              'userProfile.sectionSubTitle.highest_educational_qualification'
            }
          />
        </Text>
        {userData?.educations?.map((education, index) => (
          <Card key={index} radius={'xl'} bg={'#F9F9F9'} p={14}>
            <Grid gutter={16}>
              <Grid.Col span={12}>
                <Stack gap={0}>
                  <Text fz="caption_l">
                    <Translation tkey={'userProfile.label.country'} />
                  </Text>
                  <Text c="dimmed" fz="body_s">
                    {education?.country ?? '-'}
                  </Text>
                </Stack>
              </Grid.Col>
              <Grid.Col span={12}>
                <Stack gap={0}>
                  <Text fz="caption_l">
                    <Translation tkey={'userProfile.label.institution'} />
                  </Text>
                  <Text c="dimmed" fz="body_s">
                    {education?.institution ?? '-'}
                  </Text>
                </Stack>
              </Grid.Col>
              <Grid.Col span={12}>
                <Stack gap={0}>
                  <Text fz="caption_l">
                    <Translation tkey={'userProfile.label.field_of_study'} />
                  </Text>
                  <Text c="dimmed" fz="body_s">
                    {education?.program_name ? education?.program_name : '-'}
                  </Text>
                </Stack>
              </Grid.Col>

              <Grid.Col span={12}>
                <Text fz="caption_l">Proof of Completion</Text>

                {Array.isArray(education?.files) &&
                education.files.length > 0 ? (
                  education.files.map((file, index) => (
                    <Badge
                      key={index}
                      onClick={() => downloadAuthFile(file?.file as string)}
                      variant="outline"
                      color="gray"
                      bg="white"
                      radius="xl"
                      size="lg"
                      leftSection={
                        <IconFileDescription size={16} color="blue" />
                      }
                      style={{
                        borderColor: '#DEE0E3',
                        borderWidth: '2px',
                        cursor: 'pointer',
                        marginRight: 8,
                        marginBottom: 8,
                      }}
                    >
                      <Text size="xs" fw={500} c="black">
                        {file?.title ?? '-'}
                      </Text>
                    </Badge>
                  ))
                ) : (
                  <Text c="dimmed">-</Text>
                )}
              </Grid.Col>
            </Grid>
          </Card>
        ))}
      </Stack>
      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation
            tkey={'userProfile.sectionSubTitle.technical_expertise'}
          />
        </Text>
        <Card bg="#F9F9F9" p={14} radius="xl">
          <Stack>
            <Stack gap="xs">
              <Text fz="caption_l">Expertises</Text>
              {Array.isArray(userData?.technical_expertise) &&
              userData?.technical_expertise.length > 0 ? (
                <Group gap="sm">
                  {userData.technical_expertise.map((expertise, index) => {
                    const isOther = expertise.name.toUpperCase() === 'OTHER';
                    const displayName = isOther
                      ? userData?.technical_expertise_other || expertise.name
                      : expertise.name;
                    return (
                      <Badge
                        key={index}
                        variant="outline"
                        color="gray"
                        bg="white"
                        radius="md"
                        size="lg"
                        style={{
                          borderColor: '#DEE0E3',
                          borderWidth: '1px',
                          textTransform: 'none',
                        }}
                      >
                        <Text size="caption_m" fw={500}>
                          {displayName}
                        </Text>
                      </Badge>
                    );
                  })}
                </Group>
              ) : (
                <Text>-</Text>
              )}
            </Stack>
          </Stack>
        </Card>
      </Stack>
      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation
            tkey={'userProfile.sectionSubTitle.training_certification'}
          />
        </Text>
        {Array.isArray(userData?.training_certificates) &&
        userData.training_certificates.length > 0 ? (
          userData?.training_certificates?.map((certificate, index) => (
            <Card radius={'xl'} bg={'#F9F9F9'} p={14} key={index}>
              <Stack gap={16}>
                <Stack gap={0}>
                  <Text fz="caption_l" fw={500}>
                    <Translation tkey={'userProfile.label.type_of_training'} />
                  </Text>
                  <Text c="dimmed" fz="caption_l" fw={400}>
                    {certificate?.label}
                  </Text>
                </Stack>
                <Group>
                  {certificate?.files?.map((file, index) => (
                    <Badge
                      onClick={() => downloadAuthFile(file?.file as string)}
                      key={index}
                      variant="outline"
                      color="gray"
                      bg={'white'}
                      radius={'md'}
                      size="lg"
                      leftSection={
                        <IconFileDescription size={16} color="blue" />
                      }
                      style={{
                        cursor: 'pointer',
                        borderColor: '#DEE0E3',
                        borderWidth: '2px',
                      }}
                    >
                      <Text size="xs" fw={500} c={'black'}>
                        {file?.title ?? '-'}
                      </Text>
                    </Badge>
                  ))}
                </Group>
              </Stack>
            </Card>
          ))
        ) : (
          <Text c="dimmed" fz="caption_l">
            None
          </Text>
        )}
      </Stack>
      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation tkey={'userProfile.sectionSubTitle.languages'} />
        </Text>
        <Group>
          {Array.isArray(userData?.languages) &&
          userData?.languages.length > 0 ? (
            <Group
              gap={rem(4)}
              bg={'#F9F9F9'}
              p={14}
              w="100%"
              style={{ borderRadius: theme.radius.xl }}
            >
              {userData.languages.map((language, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  color="gray"
                  bg={'white'}
                  radius={'md'}
                  size="lg"
                  style={{
                    borderColor: '#DEE0E3',
                    borderWidth: '1px',
                    textTransform: 'none',
                  }}
                >
                  <Text size="xs" fw={500}>
                    {language?.language ?? 'None'}
                  </Text>
                </Badge>
              ))}
            </Group>
          ) : (
            <Text c="dimmed" fz="caption_l">
              None
            </Text>
          )}
        </Group>
      </Stack>

      <Publication publication={userData?.publications} />

      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation tkey={'userProfile.sectionSubTitle.orcid'} />
        </Text>
        <Stack
          gap={16}
          bg={'#F9F9F9'}
          p={14}
          style={{ borderRadius: theme.radius.xl }}
        >
          <Text c="dimmed" fz="caption_l" fw={400}>
            {userData?.orcid || 'None'}
          </Text>
        </Stack>
      </Stack>
      <Stack gap={8}>
        <Text fz="body_m" fw={600}>
          <Translation tkey={'userProfile.sectionSubTitle.external_reviewer'} />
        </Text>
        <Stack
          gap={16}
          bg={'#F9F9F9'}
          p={14}
          style={{ borderRadius: theme.radius.xl }}
        >
          <Text c="dimmed" fz="caption_l" fw={400}>
            {userData?.will_external_reviewer ? (
              <Translation tkey="userProfile.label.willing_to_serve" />
            ) : (
              <Translation tkey="userProfile.label.not_willing_to_serve" />
            )}
          </Text>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default EducationExpertise;
