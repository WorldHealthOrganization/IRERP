import { IRC } from '@/interface/irc.interface';
import { RootState } from '@/redux/store';
import {
  contactPersonSchema,
  IrcDetailsType,
} from '@/validations/irc.validation';
import { FieldOptions, TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import PrimaryContactSameWithHODField from './components/PrimaryContactSameWithHODField';
interface HodAndContactPersonFieldsProps {
  form: UseFormReturnType<IrcDetailsType>;
  isHod?: boolean;
  ids: [string, string, string, string, string, string];
}

export default function HodAndContactPersonFields({
  form,
  ids,
  isHod,
  disabled = false,
  sectionName,
  irc,
}: HodAndContactPersonFieldsProps & {
  sectionName?: string;
  disabled?: boolean;
  irc?: IRC;
}) {
  const { t } = useTranslation();
  const { type } = useParams();
  const followups = useSelector((state: RootState) => state.followup);

  let followUp;
  const pendingFollowUp = followups.pendingFields?.find(
    (f) => f.field_name === 'is_primary_contact_same_with_hod',
  );

  if (pendingFollowUp) {
    followUp = pendingFollowUp;
  } else {
    followUp = followups.alreadyFixedFields?.find(
      (f) => f.field_name === 'is_primary_contact_same_with_hod',
    );
  }

  const isPrimaryContactSameWithHOD: boolean = ['edit', 'renew'].includes(
    type as string,
  )
    ? followUp?.updated_value?.is_primary_contact_same_with_hod
      ? !!followUp?.updated_value?.is_primary_contact_same_with_hod
      : !!followUp?.form_value?.is_primary_contact_same_with_hod
    : !!form.getValues().is_primary_contact_same_with_hod;

  const commonFields: (FieldOptions & { manualControl?: boolean })[] = useMemo(
    () => [
      {
        span: 12,
        id: ids[0],
        type: 'text',
        withAsterisk: true,
        label: t(
          'completeIrcRegister.steps.ircDetails.headInstitute.firstname.label',
        ),
        placeholder: t(
          'completeIrcRegister.steps.ircDetails.headInstitute.firstname.placeholder',
        ),
        maxLength: 50,
        disabled,
        validationSchema: contactPersonSchema.shape.first_name,
      },
      {
        span: 12,
        id: ids[1],
        maxLength: 50,
        type: 'text',
        label: (
          <Translation
            tkey="completeIrcRegister.steps.ircDetails.headInstitute.middlename.label"
            // @ts-expect-error ignore
            components={{
              Text: <Text c="dimmed" component="span" size="caption_l" />,
            }}
          />
        ),
        placeholder:
          'completeIrcRegister.steps.ircDetails.headInstitute.middlename.placeholder',
        disabled,
        validationSchema: contactPersonSchema.shape.middle_name,
      },

      {
        span: 12,
        id: ids[2],
        maxLength: 50,
        type: 'text',
        withAsterisk: true,
        disabled,
        label:
          'completeIrcRegister.steps.ircDetails.headInstitute.lastname.label',
        placeholder:
          'completeIrcRegister.steps.ircDetails.headInstitute.lastname.placeholder',
        validationSchema: contactPersonSchema.shape.last_name,
      },
      {
        span: 12,
        id: ids[3],
        type: 'text',
        disabled,
        label:
          'completeIrcRegister.steps.ircDetails.headInstitute.designation.label',
        placeholder:
          'completeIrcRegister.steps.ircDetails.headInstitute.designation.placeholder',

        helperText: isHod
          ? 'Specify the title or position of the head of the institute or department.'
          : 'Specify the title or position of contact person of the institute or department.',
        validationSchema: contactPersonSchema.shape.honorific,
      },
      {
        span: 12,
        id: ids[4],
        type: 'text',
        disabled,
        withAsterisk: true,
        label: 'completeIrcRegister.steps.ircDetails.headInstitute.email.label',
        placeholder:
          'completeIrcRegister.steps.ircDetails.headInstitute.email.placeholder',

        helperText: isHod
          ? 'Provide the official email address of the institutions head.'
          : 'Provide the official email address of the institutions contact person.',
        validationSchema: contactPersonSchema.shape.email,
      },
      {
        span: 12,
        id: ids[5],
        type: 'phone',
        withAsterisk: true,
        disabled,
        label: 'completeIrcRegister.steps.ircDetails.headInstitute.phone.label',
        placeholder:
          'completeIrcRegister.steps.ircDetails.headInstitute.phone.placeholder',
        validationSchema: contactPersonSchema.shape.phone,
      },
    ],
    [isHod, disabled, ids, t],
  );

  const fieldSets: TFieldSet[] = [
    {
      legend: '',
      fields:
        sectionName === 'director'
          ? commonFields
          : (
              [
                <PrimaryContactSameWithHODField
                  form={form}
                  irc={irc}
                  sectionName={sectionName}
                />,
              ] as TFieldSet['fields']
            ).concat(isPrimaryContactSameWithHOD ? [] : commonFields),
    },
  ];
  return (
    <>
      <FormGeneratorWithIrcEditWrapper
        isSection
        sectionName={sectionName}
        form={form}
        fields={fieldSets}
        isNestedField={sectionName === 'contact_person'}
      />
    </>
  );
}
