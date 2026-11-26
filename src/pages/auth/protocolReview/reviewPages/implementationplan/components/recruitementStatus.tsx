import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function RecruitmentStatus() {
  const { implementation_plan } = useSelector(selectProtocolReview);

  return (
    <ReduxViewComponent
      reduxState={implementation_plan}
      reference="recruitment_status_display"
      type="text"
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocolReview.tabs.implementationPlan.timeline.recruitmentStatus" />
        </Text>
      }
    />
  );
}
