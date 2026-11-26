import { IProtocolForm } from '@/interface/protocol.interface';
import { createFormContext } from '@mantine/form';

const [ProtocolFormContextProvider, useProtocolFormContext, useProtocolForm] =
  createFormContext<IProtocolForm>();

export default Object.assign({
  ProtocolFormContextProvider,
  useProtocolFormContext,
  useProtocolForm,
});
