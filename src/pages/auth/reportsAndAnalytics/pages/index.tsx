import { useParams } from 'react-router-dom';
import { ReportParams } from '../reports.interface';
import useFilterScope from '../hooks/useFilterScope';
import AllProtocolsReport from './allProtocols';
import GeographicDistributionReport from './geographicDistribution';
import InvestmentAnalysisReport from './investmentAnaylsis';
import IrcPerformanceReport from './ircPerformance';
import OperationalComplianceReport from './operationalCompliance';
import ResearcherDemographicsReport from './researcherDemographics';
import ResearchLandscapeReport from './researchLandscape';

export default function Reports() {
  const { reportType } = useParams<ReportParams>();
  useFilterScope();
  switch (reportType) {
    case 'researchLandscape':
      return <ResearchLandscapeReport />;
    case 'researchInvestment':
      return <InvestmentAnalysisReport />;
    case 'allProtocols':
      return <AllProtocolsReport />;
    case 'ircPerformance':
      return <IrcPerformanceReport />;
    case 'operationalCompliance':
      return <OperationalComplianceReport />;
    case 'researcherDemographics':
      return <ResearcherDemographicsReport />;
    case 'geographicDistribution':
      return <GeographicDistributionReport />;
    default:
      return <div>Default Report</div>;
  }
}
