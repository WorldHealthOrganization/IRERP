import { IProtocolForm } from '@/interface/protocol.interface';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import { LoadingOverlay } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import ProtocolFormFooter from './components/ProtocolFormFooter';
import ProtocolFormHeader from './components/ProtocolFormHeader';
import ProtocolSidebar from './components/Sidebar';
import protocolForm from './contexts/protocolFormContext';
import ProtocolForms from './forms';
import useProtocolForm from './hooks/useProtocolForm';

const { ProtocolFormContextProvider } = protocolForm;

export default function CreateProtocol() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolForm();

  return (
    <ProtocolFormContextProvider form={form}>
      <LoadingOverlay visible={form.submitting} />
      <form className="relative" onSubmit={form.onSubmit(() => {})}>
        <ProtocolFormHeader />
        <ProtocolSidebar />
        <ProtocolForms />
        <ProtocolFormFooter />
        <FormValues form={form} formState="" mode="controlled" />
      </form>
    </ProtocolFormContextProvider>
  );
}
