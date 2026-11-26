import { IProtocolForm } from '@/interface/protocol.interface';
import { UserOrManualSchema } from '@/validations/protocol/researchTeamAndContact.validation';
import { useUserSearch } from '@components/userSearch/UserSearchContext';
import { UseFormReturnType } from '@mantine/form';
import valueExtractor from '@utils/valueExtractor';

export function useDynamicFormList<T extends object>({
  form,
  fieldPath,
  defaultItem,
}: {
  form: UseFormReturnType<IProtocolForm>;
  fieldPath: string;
  defaultItem: T;
}) {
  const { removeSelectedUser } = useUserSearch();

  const addItem = () => {
    form.insertListItem(fieldPath, { ...defaultItem });
  };

  const removeItem = (index: number) => {
    const member = valueExtractor(
      form.getValues(),
      `${fieldPath}.${index}`,
    ) as UserOrManualSchema;
    if ('profile' in member && typeof member.profile === 'string') {
      removeSelectedUser(member.profile);
    }
    form.removeListItem(fieldPath, index);
  };

  return { addItem, removeItem };
}
