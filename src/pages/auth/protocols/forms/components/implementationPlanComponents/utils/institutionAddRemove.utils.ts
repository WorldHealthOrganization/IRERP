import { IProtocolForm } from '@/interface/protocol.interface';
import { UseFormReturnType } from '@mantine/form';

export const createInstitutionField = () => ({
  institution: '',
  name: '',
  no_bed: 0,
  contact_person_name: '',
  contact_person_email: '',
  contact_person_phone: '',
  is_key_institute: false,
});

export const addInstitutionalField = (
  form: UseFormReturnType<IProtocolForm>,
) => {
  form.insertListItem(
    'implementation_plan.site_institutions',
    createInstitutionField(),
  );
};

export const removeInstitutionalField = (
  form: UseFormReturnType<IProtocolForm>,
  index: number,
) => {
  form.removeListItem('implementation_plan.site_institutions', index);
};

export const removeAllInstitutionalFieldExceptFirst = (
  form: UseFormReturnType<IProtocolForm>,
) => {
  const institutions = form.getValues().implementation_plan.site_institutions;

  if (!Array.isArray(institutions) || institutions.length <= 1) return;

  for (let i = institutions.length - 1; i > 0; i--) {
    form.removeListItem('implementation_plan.site_institutions', i);
  }
};
