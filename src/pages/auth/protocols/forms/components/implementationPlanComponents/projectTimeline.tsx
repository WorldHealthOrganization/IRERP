import { Stack } from '@mantine/core';
import RecruitmentStatus from './RecruitmentStatus';
import AnticipatedFields from './anticipatedFields';

// const { useProtocolFormContext } = protocolFormContext;
export default function ProjectTimeline() {
  // const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  return (
    <>
      <Stack gap="md">
        <AnticipatedFields />
        {/* {form.getValues().methodology?.study_type === 'interventional' && ( */}
        <RecruitmentStatus />
        {/* )} */}
      </Stack>
    </>
  );
}
