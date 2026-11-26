import { IListReponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import { Grid, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import {
  PostApprovalReport,
  SAEParticipant,
} from '../../../protocolPostApproval.interface';
import { Participants } from './ParticipantCard';

interface SAEDetailsProps {
  sae: PostApprovalReport;
}

export default function SAEDetails({ sae }: SAEDetailsProps) {
  const participants = useFetch<'get', IListReponse<SAEParticipant>>(
    `/protocols/sae-participants/`,
    'get',
    {},
    `actionable_report=${sae.id}`,
  );
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <Stack>
      <Grid>
        {Array.from({ length: 4 }).map((_, index) => {
          const fieldInfo: { value: string | number; label: string } = {
            value: '-',
            label: '',
          };
          switch (index) {
            case 0:
              fieldInfo.value = sae.date_of_initial_report
                ? dayjs(sae.date_of_initial_report).format(dateFormat)
                : '-';
              fieldInfo.label = 'Initial Report Date';
              break;
            case 1:
              fieldInfo.value = sae.date_of_onset_of_sae
                ? dayjs(sae.date_of_onset_of_sae).format(dateFormat)
                : '-';
              fieldInfo.label = 'Date of Onset';
              break;
            case 2:
              fieldInfo.value = participants?.data?.data?.results?.length || 0;
              fieldInfo.label = 'Total Participants';
              break;
            case 3:
              fieldInfo.value = sae.sae_report_type
                ? normalizeSnakeCase(sae.sae_report_type)
                : '-';
              fieldInfo.label = 'SAE Report Type';
              break;
            case 4:
              fieldInfo.value = sae.action_details;
              fieldInfo.label = 'Description of SAE';
              break;

            default:
              fieldInfo.value = '-';
              fieldInfo.label = '';
          }
          return (
            <Grid.Col span={index === 4 ? 12 : 3} key={index}>
              <Text fz="caption_l" fw={500}>
                {fieldInfo.label}
              </Text>
              <Text fz="caption_l" c="dimmed">
                {fieldInfo.value}
              </Text>
            </Grid.Col>
          );
        })}
      </Grid>{' '}
      <Participants
        reportId={sae.id}
        reportData={sae}
        participants={participants?.data?.data?.results || []}
      />
    </Stack>
  );
}
