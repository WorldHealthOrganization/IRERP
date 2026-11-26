import { IProtocolForm } from '@/interface/protocol.interface';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import RandomizationDetailsComponent from './randomizationDetails';
import { isRandomizedStudy } from './utils/randomization.utils';

const { useProtocolFormContext } = protocolFormContext;

export default function RandomizationDetails() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  //Randomization visibility

  const randomize =
    form.getValues().methodology?.study_type === 'interventional';
  const visibleRandom = isRandomizedStudy(form.getValues().methodology);
  return <>{randomize && visibleRandom && <RandomizationDetailsComponent />}</>;
}
