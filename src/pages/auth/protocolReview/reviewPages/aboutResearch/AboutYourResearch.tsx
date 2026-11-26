import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Card, Divider } from '@mantine/core';
import { useSelector } from 'react-redux';
import ProtocolReviewPageTitle from '../../components/ProtocolReviewPageTitle';
import HealthConditionAndKeywordView from './components/HealthConditionAndKeywords';
import ProposalAbstract from './components/ProposalAbstract';
import ResearchArea from './components/ResearchArea';
import ResearchDomainView from './components/ResearchDomain';
import SecondaryIdentifyingNumbers from './components/SecondaryIdentifyingNumbers';
import Introduction from './components/introduction';
import ProcedureStudies from './components/procedureStudies';

export default function AboutYourResearch() {
  const { about } = useSelector(selectProtocolReview);
  return (
    <Card radius="xxl" bg="white" p="md">
      <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.aboutResearch.title" />
      <ReduxViewComponent
        reference="scientific_title"
        reduxState={about}
        type="text"
        label={
          <Translation tkey="protocols.steps.aboutYourResearch.inputs.scientificTitle.label" />
        }
      />
      <ReduxViewComponent
        reference="public_title"
        reduxState={about}
        type="text"
        label={
          <Translation tkey="protocols.steps.aboutYourResearch.inputs.publicTitle.label" />
        }
      />
      <Divider my="xs" />
      <ProposalAbstract />
      <ResearchDomainView />
      <ResearchArea />
      <ProcedureStudies />
      <HealthConditionAndKeywordView />
      <Divider my="sm" />
      <SecondaryIdentifyingNumbers />
      <Divider my="sm" />
      <Introduction />
    </Card>
  );
}
