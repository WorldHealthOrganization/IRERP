import { formatInstitutionName } from '@utils/irc.utils';
import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import { Box, Card, Divider, Grid, Stack, Text, Title } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

const ProfessionalInfo = ({ userData }: { userData: TUser }) => {
  const isPreviousExperienceEmpty =
    !userData?.previous_experience ||
    userData.previous_experience.replace(/<[^>]*>/g, '').trim() === '';

  return (
    <Stack>
      <Title order={6}>
        <Translation tkey={'userProfile.sectionTitle.professional_info'} />
      </Title>
      <Divider my={4} />

      <Stack>
        <Stack gap={0}>
          <Text fz="caption_l">
            <Translation tkey={'userProfile.label.institue_affiliation'} />
          </Text>
          <Text c="dimmed" fz="body_s">
            {userData?.is_affiliated_with_institution ? 'Yes' : 'No'}
          </Text>
        </Stack>
        {userData?.is_affiliated_with_institution && (
          <Stack gap={8}>
            <Text fz="body_m" fw={600}>
              <Translation
                tkey={'userProfile.sectionSubTitle.institute_details'}
              />
            </Text>
            {userData?.institutions?.map((institute, index) => (
              <Card radius={'xl'} bg={'#F9F9F9'} p={14} key={index}>
                <Grid gutter={16}>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey={'userProfile.label.institution'} />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {formatInstitutionName(
                          institute?.institution_name,
                          institute?.institution_city,
                        ) || '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey={'userProfile.label.country'} />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {institute?.institution_country ?? '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey={'userProfile.label.state'} />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {institute?.institution_state ?? '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey={'userProfile.label.district'} />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {institute?.institution_city ?? '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation
                          tkey={
                            'userProfile.label.current_status_within_institution'
                          }
                        />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {institute?.working_status
                          ? normalizeSnakeCase(institute?.working_status)
                          : '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <>
                        {institute?.designation &&
                          institute?.working_status !==
                            'administrative_staff' && (
                            <>
                              <Text fz="caption_l">
                                <Translation tkey="userProfile.label.official_designation" />
                              </Text>

                              <Text c="dimmed" fz="body_s">
                                {institute?.working_status === 'student'
                                  ? (institute?.degree_name ?? '-')
                                  : (institute?.designation ?? '-')}
                              </Text>
                            </>
                          )}
                      </>

                      {institute.degree && (
                        <>
                          <Text fz="caption_l">
                            Degree Program
                            {/* <Translation tkey="userProfile.label.official_designation" /> */}
                          </Text>

                          <Text c="dimmed" fz="body_s">
                            {institute?.working_status === 'student'
                              ? (institute?.degree_name ?? '-')
                              : (institute?.designation ?? '-')}
                          </Text>
                        </>
                      )}
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation
                          tkey={'userProfile.label.department_affiliation'}
                        />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {institute?.department ?? '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                </Grid>
              </Card>
            ))}
          </Stack>
        )}

        <>
          <Text fz="caption_l">
            {<Translation tkey="userProfile.label.previous_experience" />}
          </Text>
          {isPreviousExperienceEmpty ? (
            '-'
          ) : (
            <Box
              fz="body_s"
              fw={400}
              c="dimmed"
              dangerouslySetInnerHTML={{
                __html: userData?.previous_experience as string,
              }}
            />
          )}
        </>
      </Stack>
    </Stack>
  );
};

export default ProfessionalInfo;
