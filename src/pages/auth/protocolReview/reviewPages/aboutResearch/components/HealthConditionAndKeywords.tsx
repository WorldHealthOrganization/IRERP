import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { useSelector } from 'react-redux';

export default function HealthConditionAndKeywordView() {
  const { about } = useSelector(selectProtocolReview);

  return (
    <>
      <ReduxViewComponent
        reference="health_conditions"
        reduxState={about}
        type="multi-badge"
        label={
          <Translation tkey="protocols.steps.aboutYourResearch.researchDomain.inputs.healthConditionStudy.label" />
        }
        spoiler={{
          limit: 3,
          showLabel: 'Show more',
          hideLabel: 'Show less',
          size: 'xs',
          variant: 'subtle',
        }}
      />
      <ReduxViewComponent
        reference="keywords"
        reduxState={about}
        type="multi-badge"
        label={
          <Translation tkey="protocols.steps.aboutYourResearch.researchDomain.inputs.keywords.label" />
        }
      />
    </>
  );
}
