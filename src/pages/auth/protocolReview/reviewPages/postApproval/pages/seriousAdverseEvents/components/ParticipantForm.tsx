import { IListReponse } from '@/interface/api.interface';
import {
  SAECause,
  SAEOutcome,
  Seriousness,
} from '@/validations/protocol/postApproval.validation';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import { Grid, Group, Radio } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { IRCSTATUS } from '@utils/irc.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import valueExtractor from '@utils/valueExtractor';

export interface ParticipantFormProps<T = unknown> {
  prefix?: string;
  form: UseFormReturnType<T>;
  reportId: ID;
}

interface Site {
  committee: ID;
  id: ID;
  institution: ID;
  irc_status: IRCSTATUS;
  name: string;
}

export default function ParticipantForm<T = unknown>({
  prefix = '',
  form,
  reportId,
}: ParticipantFormProps<T>) {
  const keyPrefix = prefix ? `${prefix}.` : '';
  const sites = useFetch<'get', IListReponse<Site>>(
    `/protocols/actionable-reports/${reportId}/study-sites/`,
    'get',
    {
      enabled: !!reportId,
    },
  );
  const siteOptions =
    sites?.data?.data?.results?.map((item) => ({
      value: String(item.id),
      label: item.name,
    })) || [];
  return (
    <Grid>
      <Grid.Col span={4}>
        <FormElements
          type="text"
          label="Identification Number/Name"
          {...form.getInputProps(`${keyPrefix}identification`)}
        />
      </Grid.Col>
      <Grid.Col span={4}>
        <FormElements
          type="number"
          label="Age"
          {...form.getInputProps(`${keyPrefix}age`)}
        />
      </Grid.Col>
      <Grid.Col span={4}>
        <FormElements
          type="radiogroup"
          label="Sex"
          {...form.getInputProps(`${keyPrefix}sex`)}
        >
          <Group>
            <Radio value="male" label="Male" />
            <Radio value="female" label="Female" />
            <Radio value="other" label="Other" />
          </Group>
        </FormElements>
      </Grid.Col>
      <Grid.Col span={4}>
        <FormElements
          type="select"
          data={siteOptions}
          label="Study Site"
          {...form.getInputProps(`${keyPrefix}study_site`)}
        />
      </Grid.Col>

      <Grid.Col span={4}>
        <FormElements
          type="select"
          data={Object.values(SAECause).map((s) => ({
            value: s,
            label: normalizeSnakeCase(s),
          }))}
          label="Suspected Intervention Causing SAE"
          {...form.getInputProps(`${keyPrefix}sae_cause`)}
        />
      </Grid.Col>
      <Grid.Col span={4}>
        {valueExtractor(form.getValues(), `${keyPrefix}sae_cause`) ===
          SAECause.OTHER && (
          <FormElements
            type="text"
            label="Other Cause of SAE"
            {...form.getInputProps(`${keyPrefix}other_sae_cause`)}
          />
        )}
      </Grid.Col>

      <Grid.Col component={Grid}>
        <Grid.Col span={4}>
          <FormElements
            type="select"
            data={Object.values(Seriousness).map((s) => ({
              value: s,
              label: normalizeSnakeCase(s),
            }))}
            label="Seriousness"
            {...form.getInputProps(`${keyPrefix}seriousness`)}
          />
        </Grid.Col>
        {valueExtractor(form.getValues(), `${keyPrefix}seriousness`) ===
          Seriousness.OTHER && (
          <Grid.Col span={4}>
            <FormElements
              type="text"
              label="Other Seriousness"
              {...form.getInputProps(`${keyPrefix}other_seriousness`)}
            />
          </Grid.Col>
        )}
        <Grid.Col span={4}>
          {valueExtractor(form.getValues(), `${keyPrefix}seriousness`) ===
          Seriousness.DEATH ? (
            <FormElements
              type="text"
              label="Cause of Death"
              {...form.getInputProps(`${keyPrefix}cause_of_death`)}
            />
          ) : (
            <FormElements
              type="text"
              label="Treatment Taken"
              {...form.getInputProps(`${keyPrefix}treatment_taken`)}
            />
          )}
        </Grid.Col>
      </Grid.Col>

      {valueExtractor(form.getValues(), `${keyPrefix}seriousness`) !==
        Seriousness.DEATH && (
        <Grid.Col span={4}>
          <FormElements
            type="select"
            data={Object.values(SAEOutcome).map((s) => ({
              value: s,
              label: normalizeSnakeCase(s),
            }))}
            label="Outcome"
            {...form.getInputProps(`${keyPrefix}outcome`)}
          />
        </Grid.Col>
      )}
      {valueExtractor(form.getValues(), `${keyPrefix}outcome`) ===
        SAEOutcome.ONGOING && (
        <Grid.Col span={8}>
          <FormElements
            type="text"
            label="Current Status of Patient"
            {...form.getInputProps(`${keyPrefix}patient_status`)}
          />
        </Grid.Col>
      )}
    </Grid>
  );
}
