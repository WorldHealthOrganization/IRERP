import { IProtocolForm } from '@/interface/protocol.interface';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import CoInvestigatorsForm from './coInvestigatorsForm';
import PrincipalInvestigatorForm from './principalInvestigatorForm';
import PublicContactPersonFields from './publicContactPersonFields';
import ScientificContactPersonFields from './scientificContactPerson';
import SupervisorForm from './supervisorForm';

const { useProtocolFormContext } = protocolFormContext;

export default function MembersForm() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  return (
    <>
      {form.getValues().research_team.is_student_research === 'true' && (
        <SupervisorForm />
      )}

      <PrincipalInvestigatorForm />

      <CoInvestigatorsForm />

      <PublicContactPersonFields key="public-contact" />

      <ScientificContactPersonFields key="scientific-contact" />
    </>
  );
}
