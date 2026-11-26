import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { useSelector } from 'react-redux';

export default function ResearchDomainView() {
  const { about } = useSelector(selectProtocolReview);

  return (
    <ReduxViewComponent
      reference="research_domain"
      reduxState={about}
      type="multi-badge"
      label={
        <Translation tkey="protocols.steps.aboutYourResearch.researchDomain.inputs.researchDomain.label" />
      }
    />
  );
}
