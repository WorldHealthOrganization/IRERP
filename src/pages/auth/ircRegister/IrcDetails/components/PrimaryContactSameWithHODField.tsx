import { IRC } from '@/interface/irc.interface';
import { updatePendingField } from '@/redux/slices/followup.slice';
import { RootState } from '@/redux/store';
import { TField } from '@/validations/followup.validation';
import { ContactPerson, IrcDetailsType } from '@/validations/irc.validation';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import { isNotEmptyArray } from '@utils/array.utils';
import { useDispatch, useSelector } from 'react-redux';
import IrcFormElements from '../../components/IrcFormElements';
import {
  getFollowUpZodError,
  updateFollowUpFieldError,
} from '../utils/followUpMarkAsFixed.utils';

export default function PrimaryContactSameWithHODField({
  form,
  sectionName,
  irc,
}: {
  form: UseFormReturnType<IrcDetailsType>;
  sectionName?: string;
  irc: IRC | undefined;
}) {
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const followups = useSelector((state: RootState) => state.followup);
  let HODFieldsFollowUps: TField[] | ContactPerson = [];

  const isDirectorFollowedUp: boolean = !!followups?.followUps?.find(
    (f) => f?.is_section && f?.section === 'director',
  );

  const fixedHODFields = followups?.fixedFields?.filter(
    (f) => f?.is_section && f?.section === 'director',
  );

  const alreadyFixedHODFields = followups?.alreadyFixedFields?.filter(
    (f) => f?.is_section && f?.section === 'director',
  );

  const pendingContactPersonFields = followups?.pendingFields?.filter(
    (f) => f?.is_section && f?.section === 'contact_person',
  );

  if (
    isDirectorFollowedUp &&
    fixedHODFields &&
    isNotEmptyArray(fixedHODFields)
  ) {
    HODFieldsFollowUps = fixedHODFields;
  } else if (
    isDirectorFollowedUp &&
    alreadyFixedHODFields &&
    isNotEmptyArray(alreadyFixedHODFields)
  ) {
    HODFieldsFollowUps = alreadyFixedHODFields;
  } else {
    HODFieldsFollowUps = irc?.director as ContactPerson;
  }

  const followUpField = (fieldName: string, isChecked: boolean): TField => {
    const field = pendingContactPersonFields?.find(
      (f) => f?.field_name === fieldName,
    );
    let value;

    if (isDirectorFollowedUp && (HODFieldsFollowUps as TField[])?.length > 0) {
      const field = (HODFieldsFollowUps as TField[])?.find(
        (f) => f?.field_name === fieldName,
      );
      value = field?.updated_value?.[fieldName]
        ? field?.updated_value?.[fieldName]
        : field?.form_value?.[fieldName];
    } else {
      // @ts-expect-error fix later
      value = (irc?.director as ContactPerson)?.[fieldName];
    }

    return {
      ...field,
      form_value: {
        [fieldName]: isChecked ? value : '',
      },
      updated_value: {
        [fieldName]: isChecked ? value : '',
      },
    } as TField;
  };

  const primaryContactSectionFollowUp = followups?.followUps?.find(
    (f) => f.is_section && f.section === 'contact_person',
  );

  function handleContactPersonSwitchValueChange(isChecked: boolean) {
    const fieldsToUpdate = [
      'first_name',
      'middle_name',
      'last_name',
      'email',
      'honorific',
      'phone',
    ];
    const updateField = (field: TField | ContactPerson) => {
      return dispatch(
        updatePendingField({
          ...field,
        }),
      );
    };
    fieldsToUpdate.forEach((fieldName) => {
      const field = updateField(followUpField(fieldName, isChecked));

      if (!['middle_name', 'honorific'].includes(fieldName)) {
        updateFollowUpFieldError({
          fieldName,
          dispatch,
          SectionFollowUpId: primaryContactSectionFollowUp?.id as ID,
          errorPayload:
            !isChecked && !field.payload?.updated_value?.[fieldName]
              ? getFollowUpZodError(fieldName)
              : null,
        });
      }
    });
  }

  return (
    <IrcFormElements
      section={sectionName}
      elementProps={{
        id: 'is_primary_contact_same_with_hod',
        type: 'switch',
        label: t('completeIrcRegister.steps.ircDetails.primaryContact.label'),
        ...form.getInputProps('is_primary_contact_same_with_hod', {
          type: 'checkbox',
        }),
        manualControls: {
          checked(field) {
            // @ts-expect-error fix later
            return !!(Object.keys(field?.updated_value)?.length > 0
              ? field?.updated_value?.is_primary_contact_same_with_hod
              : field?.form_value?.is_primary_contact_same_with_hod);
          },
          onChange(field, e) {
            dispatch(
              updatePendingField({
                ...field,
                updated_value: {
                  is_primary_contact_same_with_hod: (
                    e as React.ChangeEvent<HTMLInputElement>
                  ).target.checked,
                },
                form_value: {
                  is_primary_contact_same_with_hod: (
                    e as React.ChangeEvent<HTMLInputElement>
                  ).target.checked,
                },
              }),
            );

            if ('target' in (e as React.ChangeEvent<HTMLInputElement>))
              // if ((e as React.ChangeEvent<HTMLInputElement>).target.checked) {
              handleContactPersonSwitchValueChange(
                (e as React.ChangeEvent<HTMLInputElement>).target.checked,
              );
            // }
          },
        },
      }}
    />
  );
}
