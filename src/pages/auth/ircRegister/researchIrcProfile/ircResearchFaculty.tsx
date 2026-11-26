import { ircResearch } from '@/validations/irc.validation';
import {
  engagedFacultyMemberSchema,
  ethicsTrainedMembersSchema,
  followUpAnnualResearchBudgetSchema,
  phdHoldersSchema,
} from '@/validations/ircFields.validation';
import { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { useMemo } from 'react';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';

const IrcResearchFaculty = ({ form }: PropsWithForm<ircResearch>) => {
  const { t } = useTranslation();

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        legend: '',
        fields: [
          {
            span: 12,
            id: 'engaged_faculty_member',
            type: 'number',
            allowDecimal: false,
            label: t(
              'completeIrcRegister.steps.facultyResearchResources.facultyInvolved',
            ),
            placeholder: 'e.g., 25',
            helperText:
              'Enter the estimated number of faculty actively conducting research.',
            validationSchema: engagedFacultyMemberSchema,
            trimLeadingZeroesOnBlur: true,
            required: true,
          },
          {
            span: 12,
            id: 'ethics_trained_members',
            required: true,
            type: 'number',
            allowDecimal: false,
            trimLeadingZeroesOnBlur: true,
            label: t(
              'completeIrcRegister.steps.facultyResearchResources.facultyTrained',
            ),
            placeholder: 'e.g., 25',
            helperText:
              'Provide an estimate of faculty members who have completed research ethics training.',
            validationSchema: ethicsTrainedMembersSchema,
          },
          {
            span: 12,
            id: 'phd_holders',
            type: 'number',
            allowDecimal: false,
            trimLeadingZeroesOnBlur: true,
            label: t(
              'completeIrcRegister.steps.facultyResearchResources.facultyWithPhDs',
            ),
            placeholder: 'e.g., 10',
            helperText:
              'Include an estimate of all faculty members with a doctoral degree.',
            validationSchema: phdHoldersSchema,
            required: true,
          },
          // {
          //   span: 12,
          //   id: 'avg_research_budget',
          //   type: 'number',
          //   label: t(
          //     'completeIrcRegister.steps.facultyResearchResources.annualResearchBudget',
          //   ),
          //   placeholder: 'eg., 3',
          // },
          {
            span: 12,
            id: 'avg_research_budget',
            type: 'currency',
            label: t(
              'completeIrcRegister.steps.facultyResearchResources.annualResearchBudget',
            ),
            placeholder: 'e.g., 500,000',
            helperText:
              'Provide the estimated average annual research budget over the past 5 years.',
            manualControls: {
              onBlur: () => {},
            },
            validationSchema: followUpAnnualResearchBudgetSchema,
            required: true,
          },
        ],
      },
    ],
    [t],
  );

  const theme = useMantineTheme();
  return (
    <Stack gap={rem(0)} mb={rem(26)} data-testid="research-faculty">
      <Text fw={500} mb={rem(8)} fz="body_m">
        <Translation tkey="completeIrcRegister.steps.facultyResearchResources.title" />
      </Text>
      <Paper
        bg="gray.0"
        radius={theme.radius.xl}
        p={rem(16)}
        data-testid="faculty-form-wrapper"
      >
        <FormGeneratorWithIrcEditWrapper form={form} fields={fieldSets} />
      </Paper>
    </Stack>
  );
};

export default IrcResearchFaculty;
