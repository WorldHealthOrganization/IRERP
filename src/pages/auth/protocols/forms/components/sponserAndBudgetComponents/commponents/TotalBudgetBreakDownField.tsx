import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function TotalBudgetBreakDownField() {
  const { t } = useTranslation();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { sponsorship_budget },
  } = useSelector(selectProtocol);

  return (
    <>
      <ReduxFormField
        reference="budget_breakdown"
        reduxState={sponsorship_budget}
        type="rich-text"
        minHeight={rem(150)}
        withToolbar
        withAsterisk
        id="sponsorship_budget.budget_breakdown"
        label={
          <Translation tkey="protocols.steps.sponsorAndBudget.budgetBreakDown.label" />
        }
        description=" Provide a detailed breakdown of the total project budget under the following categories: Human Resource Cost, Field Cost, Laboratory Cost, Data Management Cost, Dissemination Cost, Logistic Cost, Monitoring and Evaluation Cost, Report Writing, and Miscellaneous Cost."
        placeholder={t(
          'protocols.steps.sponsorAndBudget.budgetBreakDown.placeholder',
        )}
        key={form.key('sponsorship_budget.budget_breakdown')}
        {...form.getInputProps('sponsorship_budget.budget_breakdown')}
      />
    </>
  );
}
