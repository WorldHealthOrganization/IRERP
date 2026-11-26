import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatInstitutionName } from '@utils/irc.utils';
import { RESEARCH_TEAM_MEMBER_ROLE } from '@/constants/protocols';
import type { Field } from '@/interface/fields.interface';
import type { ResearchTeamMemberField } from '@/interface/protocol.interface';
import COITag, {
  hasDeclaredCOI,
} from '@pages/auth/protocolReview/components/conflictOfInterest/COITag';
import ProfileAvatar from '@components/profile/viewProfile';
import Translation from '@components/Translation';
import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import FileView from '@components/ViewComponents/FileView';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Avatar,
  Badge,
  Box,
  Divider,
  Grid,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconFileInvoice,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
} from '@tabler/icons-react';

const ROLE_LABEL_KEYS: Record<string, string> = {
  [RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS]: 'superVisor',
  [RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR]: 'principalInvestigator',
  [RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR]: 'copi',
  [RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR]: 'coInvestigator',
  [RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]: 'publicContactPerson',
  [RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]:
    'scientificContactPerson',
};

type Member = ResearchTeamMemberField & {
  fullname?: Field<string>;
  has_conflict_of_interest?: Field<string>;
  declaration_of_coi?: Field<string>;
  profile_image_url?: Field<string>;
  profile_id?: Field<ID>;
  affiliation: Field<
    {
      institution_name: string;
      // District of the institute (shown as "Institute, District")
      district?: string | null;
      // Current status within the institute: faculty, student, administrative_staff or other
      working_status?: string | null;
      designation: string;
      degree_name?: string | null;
      department: string;
      institution_id: number;
    }[]
  >;
};

export default function MemberDetails({ member }: { member: Member }) {
  const roleLabelKey = ROLE_LABEL_KEYS[member?.type?.value];

  const contactSlot = (
    <Group gap="md" mt={4}>
      {member?.email?.value && (
        <Group gap={4}>
          <IconMail size={14} />
          <Text size="sm">{member.email.value}</Text>
        </Group>
      )}
      {member?.phone?.value && (
        <Group gap={4}>
          <IconPhone size={14} />
          <Text size="sm">{member.phone.value}</Text>
        </Group>
      )}
      {member?.nationality?.value && (
        <Group gap={4}>
          <IconWorld size={14} />
          <Text size="sm">{member.nationality.value}</Text>
        </Group>
      )}
      {member?.address?.value && (
        <Group gap={4}>
          <IconMapPin size={14} />
          <Text size="sm">{member.address.value}</Text>
        </Group>
      )}
    </Group>
  );

  const isContactPerson = [
    RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON,
    RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON,
  ].includes(member?.type?.value);

  const declaredCOI = hasDeclaredCOI(
    member?.has_conflict_of_interest?.value?.toString(),
  );

  return (
    <Paper shadow="sm" p="lg" radius="md" withBorder>
      {member?.profile_id?.value ? (
        <ProfileAvatar
          userId={member.profile_id.value}
          name={member?.fullname?.value}
          src={member?.profile_image_url?.value}
          size={48}
          radius="full"
          additionalNameElement={
            <Group gap="xs">
              <Badge size="sm" variant="light" color="blue">
                <Translation
                  tkey={`protocolReview.tabs.researchTeam.${roleLabelKey}`}
                />
              </Badge>
              {declaredCOI && <COITag />}
            </Group>
          }
          detailsSlot={contactSlot}
        />
      ) : (
        <Group gap="sm" wrap="nowrap">
          <Avatar
            size={48}
            radius="full"
            src={member?.profile_image_url?.value}
            name={member?.fullname?.value}
            color="blue"
          />
          <Stack gap={2}>
            <Group gap="xs">
              <Text size="md" fw={500}>
                {member?.fullname?.value}
              </Text>
              {roleLabelKey && (
                <Badge size="sm" variant="light" color="blue">
                  <Translation
                    tkey={`protocolReview.tabs.researchTeam.${roleLabelKey}`}
                  />
                </Badge>
              )}
              {declaredCOI && <COITag />}
            </Group>
            {contactSlot}
          </Stack>
        </Group>
      )}

      {member?.affiliation?.value?.length > 0 && (
        <>
          <Divider my="md" />
          <Text size="sm" fw={500} mb="xs">
            <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.affiliation" />
          </Text>
          <Stack gap="sm">
            {member.affiliation.value.map((aff, index) => (
              <Paper key={index} p="sm" radius="md" withBorder>
                <Grid gutter={12}>
                  <Grid.Col span={12}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.institution" />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {formatInstitutionName(
                          aff.institution_name,
                          aff.district,
                        ) || '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.currentStatus" />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {aff.working_status
                          ? normalizeSnakeCase(aff.working_status)
                          : '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap={0}>
                      <Text fz="caption_l">
                        {/* Students are listed with their degree program */}
                        <Translation
                          tkey={
                            aff.working_status === 'student'
                              ? 'protocolReview.tabs.researchTeam.memberDetail.degreeProgram'
                              : 'protocolReview.tabs.researchTeam.memberDetail.designation'
                          }
                        />
                      </Text>
                      <Text c="dimmed" fz="body_s">
                        {(aff.working_status === 'student'
                          ? aff.degree_name
                          : aff.designation) || '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  {aff.department && (
                    <Grid.Col span={12}>
                      <Stack gap={0}>
                        <Text fz="caption_l">
                          <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.department" />
                        </Text>
                        <Text c="dimmed" fz="body_s">
                          {aff.department}
                        </Text>
                      </Stack>
                    </Grid.Col>
                  )}
                </Grid>
              </Paper>
            ))}
          </Stack>
        </>
      )}

      {member?.type?.value === RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS && (
        <>
          <Divider my="md" />
          <Group gap="lg">
            {(member?.cv?.value?.length ?? 0) > 0 && (
              <Box className="p-2">
                <ViewLabel>
                  <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.cv" />
                </ViewLabel>
                {member.cv?.value?.map((file, i) => (
                  <Badge
                    key={i}
                    leftSection={
                      <ThemeIcon variant="subtle" size={18} c="blue">
                        <IconFileInvoice />
                      </ThemeIcon>
                    }
                    classNames={{
                      root: 'cursor-pointer shadow-sm border-[var(--mantine-color-gray-2)] border-[1px]',
                    }}
                    onClick={() => downloadAuthFile(file.file as string)}
                    title={file.title}
                    bg="white"
                    color="gray"
                    c="black"
                    radius={rem(8)}
                    fw={500}
                    tt="none"
                    variant="default"
                    size="xl"
                    fz="caption_l"
                  >
                    {file.title}
                  </Badge>
                ))}
              </Box>
            )}
            {(member?.ethics_training?.value?.length ?? 0) > 0 && (
              <Box className="p-2">
                <ViewLabel>
                  <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.ethics" />
                </ViewLabel>
                {member.ethics_training?.value?.map((file, i) => (
                  <Badge
                    key={i}
                    leftSection={
                      <ThemeIcon variant="subtle" size={18} c="blue">
                        <IconFileInvoice />
                      </ThemeIcon>
                    }
                    classNames={{
                      root: 'cursor-pointer shadow-sm border-[var(--mantine-color-gray-2)] border-[1px]',
                    }}
                    onClick={() => downloadAuthFile(file.file as string)}
                    title={file.title}
                    bg="white"
                    color="gray"
                    c="black"
                    radius={rem(8)}
                    fw={500}
                    tt="none"
                    variant="default"
                    size="xl"
                    fz="caption_l"
                  >
                    {file.title}
                  </Badge>
                ))}
              </Box>
            )}
          </Group>
        </>
      )}

      {!isContactPerson && (
        <>
          <Divider my="md" />
          <Stack gap="sm">
            <ReduxViewComponent
              reduxState={member}
              reference="has_conflict_of_interest"
              type="text"
              label="Has Conflict of Interest?"
            />
            {!!member?.resume_url?.value && (
              <Box className="p-2">
                <ViewLabel>CV</ViewLabel>
                <Badge
                  leftSection={
                    <ThemeIcon variant="subtle" size={18} c="blue">
                      <IconFileInvoice />
                    </ThemeIcon>
                  }
                  classNames={{
                    root: 'cursor-pointer shadow-sm border-[var(--mantine-color-gray-2)] border-[1px]',
                  }}
                  onClick={() => {
                    downloadAuthFile(member?.resume_url?.value as string);
                  }}
                  title={'Download CV'}
                  bg="white"
                  color="gray"
                  c="black"
                  radius={rem(8)}
                  fw={500}
                  tt="none"
                  variant="default"
                  size="xl"
                  fz="caption_l"
                >
                  Download CV
                </Badge>
              </Box>
            )}
            {declaredCOI && !!member?.declaration_of_coi?.value && (
              <ReduxViewComponent
                reduxState={member}
                reference="declaration_of_coi"
                type="text"
                label="Conflict of Interest Declaration"
              />
            )}
          </Stack>
        </>
      )}

      {member?.training_certificates?.value?.length > 0 && (
        <>
          <Divider my="md" />
          <Text size="sm" fw={500} mb="xs">
            <Translation tkey="protocolReview.tabs.researchTeam.memberDetail.training_certificates" />
          </Text>
          <Stack gap="sm">
            {member.training_certificates.value.map((cert) => {
              const oldFiles = member.training_certificates.oldValue?.find(
                (old) => old.id === cert.id || old.label === cert.label,
              )?.files;
              return (
                <FileView
                  key={cert.id}
                  // label={cert.label}
                  value={cert.files ?? []}
                  oldValue={oldFiles}
                  containerProps={{ className: 'p-0' }}
                />
              );
            })}
          </Stack>
        </>
      )}
    </Paper>
  );
}
