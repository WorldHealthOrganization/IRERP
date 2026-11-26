import {
  SAEOutcome,
  Seriousness,
} from '@/validations/protocol/postApproval.validation';
import {
  ActionIcon,
  Button,
  Card,
  Collapse,
  Flex,
  Grid,
  Group,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconChevronDown, IconChevronUp, IconPlus } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { omit } from '@utils/objectUtils';
import {
  PostApprovalReport,
  SAEParticipant,
} from '../../../protocolPostApproval.interface';
import ParticipantFormModal from './ParticpantFormModal';

// const keys: {
//   [key: string]: {
//     label: string;
//     value: string;
//   };
// } = {
//   identification_number: {
//     label: 'Identification Number',
//     value: 'SAE-2025-047',
//   },
//   age: { label: 'Age', value: '25' },
//   sex: { label: 'Sex', value: 'Male' },
//   study_site: { label: 'Study Site', value: 'Site 1' },
//   seriousness: { label: 'Seriousness', value: 'Serious' },
//   cause_of_death: { label: 'Cause of Death', value: 'Unknown' },
//   suspected_intervention_causing_sae: {
//     label: 'Suspected Intervention Causing SAE',
//     value: 'Aspirin',
//   },
//   treatment_taken: { label: 'Treatment Taken', value: 'Aspirin' },
//   outcome: { label: 'Outcome', value: 'Death' },
//   current_status_of_patient: {
//     label: 'Current Status of Patient',
//     value: 'Alive',
//   },
// };

interface ParticipantCardProps {
  participant: SAEParticipant;
}
export function ParticipantCard({ participant }: ParticipantCardProps) {
  return (
    <Card bg="gray.0">
      <Grid>
        {Object.entries(
          omit(participant, [
            'id',
            'created_at',
            'updated_at',
            'other_seriousness',
            'other_sae_cause',
          ]),
        )
          .filter(([key]) => {
            if (participant.seriousness === Seriousness.DEATH) {
              return key !== 'treatment_taken' && key !== 'outcome';
            }
            return key !== 'cause_of_death';
          })
          .filter(([key]) => {
            if (
              participant.seriousness !== Seriousness.DEATH &&
              participant.outcome === SAEOutcome.ONGOING
            ) {
              return true;
            }
            return key !== 'patient_status';
          })
          .map(([label, value], index) => {
            const keyValue = () => {
              let kv = { label: '', value: '' };
              switch (label) {
                case 'identification':
                  kv = { label: 'Identification Number/Name', value };
                  break;
                case 'seriousness':
                  kv = {
                    label,
                    value: value ? value : participant.other_seriousness,
                  };
                  break;
                case 'sae_cause':
                  kv = {
                    label: 'Suspected Intervention Causing SAE',
                    value: value ? value : participant.other_sae_cause,
                  };
                  break;
                case 'patient_status':
                  kv = {
                    label: 'Current Status of Patient',
                    value: value ? value : participant?.patient_status,
                  };
                  break;
                case 'cause_of_death':
                  kv = {
                    label: 'Cause of Death',
                    value: value ? value : '-',
                  };
                  break;

                default:
                  kv = { label, value };
                  break;
              }
              return {
                label: normalizeSnakeCase(kv.label),
                value:
                  typeof kv.value === 'string'
                    ? normalizeSnakeCase(kv.value)
                    : kv.value || '-',
              };
            };
            return (
              <Grid.Col key={index} span={4}>
                <Text fz="caption_l" fw={500}>
                  {keyValue().label}
                </Text>
                <Text fz="caption_l" c="dimmed">
                  {keyValue().value}
                </Text>
              </Grid.Col>
            );
          })}
      </Grid>
    </Card>
  );
}

interface ParticipantsProps {
  reportId: ID;
  reportData: PostApprovalReport;
  participants: SAEParticipant[];
}

export function Participants({
  reportId,
  reportData,
  participants,
}: ParticipantsProps) {
  const [opened, { toggle }] = useDisclosure(false);
  const { isSubmitterRole } = useProtocolReviewUtils({});

  return (
    <Stack gap="xs">
      <Flex justify="space-between" align="center">
        <Text fz="caption_l" fw={500}>
          Participants Details
        </Text>
        <Group>
          {isSubmitterRole && reportData.status === 'draft' && (
            <Button
              variant="outline"
              size="sm"
              fw={400}
              rightSection={
                <ThemeIcon size="xs" variant="transparent">
                  <IconPlus />
                </ThemeIcon>
              }
              onClick={() =>
                modals.open({
                  centered: true,
                  modalId: 'add-participant-modal',
                  withCloseButton: false,
                  size: 'xxl',
                  children: <ParticipantFormModal reportId={reportId} />,
                })
              }
            >
              Add Participant
            </Button>
          )}
          <ActionIcon onClick={toggle} variant="transparent">
            {opened ? <IconChevronUp /> : <IconChevronDown />}
          </ActionIcon>
        </Group>
      </Flex>
      <Collapse in={opened}>
        <Stack>
          {participants?.map((participant) => (
            <ParticipantCard key={participant.id} participant={participant} />
          ))}
        </Stack>
      </Collapse>
    </Stack>
  );
}
