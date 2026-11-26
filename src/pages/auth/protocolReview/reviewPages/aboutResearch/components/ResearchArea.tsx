import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { useSelector } from 'react-redux';

export default function ResearchArea() {
  const { about } = useSelector(selectProtocolReview);
  return (
    <>
      <ReduxViewComponent
        reference="research_area"
        reduxState={about}
        type="multi-badge"
        label={
          <Translation tkey="protocols.steps.aboutYourResearch.researchDomain.inputs.researchArea.label" />
        }
      />
    </>
  );
}
