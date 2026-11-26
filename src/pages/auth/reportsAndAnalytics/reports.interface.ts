import { TFormElements } from '@components/Form/Elements';
import { ReactNode } from 'react';

export type ReportFilterField = TFormElements;
export interface ReportFrameProps {
  title: string;
  subtitle: string;
  inlineFilter?: boolean;
  printMeta?: {
    [key: string | 'title' | 'description']: string;
  };
  chart?: ReactNode;
  summary?: ReactNode;
  tabs?: ReactNode;
}

export enum ReportTypes {
  ALLPROTOCOLS = 'allProtocols',
  RESEARCHLANDSCAPE = 'researchLandscape',
  RESEARCHINVESTMENT = 'researchInvestment',
  IRCPERFORMANCE = 'ircPerformance',
  OPERATIONAL = 'operationalCompliance',
  RESEARCHERDEMOGRAPHICS = 'researcherDemographics',
  GEOGRAPHICDISTRIBUTION = 'geographicDistribution',
}

export enum REPORTFILTERS {
  FROM_DATE = 'from_date',
  TO_DATE = 'to_date',
  STATUS = 'status',
  ASSIGNEDIRC = 'assigned_irc',
  SITEIRCS = 'site_ircs',
  STUDYTYPE = 'study_type',
  RESEARCHDOMAIN = 'research_domain',
  RESEARCHAREA = 'research_area',
  REVIEWTYPE = 'review_type',
  REQUESTTYPE = 'request_type',
  SPONSORS = 'sponsors',
  PAYMENTSTATUS = 'payment_status',
  IRCNAME = 'irc_name',
  YEAR = 'year',
  DATETYPE = 'date_type',
}

export interface ResearchLandscapeReportParams extends Record<string, string> {
  reportType: ReportTypes.RESEARCHLANDSCAPE;
}

export interface ResearchInvestmentParams extends Record<string, string> {
  reportType: ReportTypes.RESEARCHINVESTMENT;
}

export interface IrcPerformanceParams extends Record<string, string> {
  reportType: ReportTypes.IRCPERFORMANCE;
}

export interface OperationalComplianceParams extends Record<string, string> {
  reportType: ReportTypes.OPERATIONAL;
}

export interface ResearcherDemographicsParams extends Record<string, string> {
  reportType: ReportTypes.RESEARCHERDEMOGRAPHICS;
}

export interface GeographicDistributionParams extends Record<string, string> {
  reportType: ReportTypes.GEOGRAPHICDISTRIBUTION;
}

export interface AllProtocolsParams extends Record<string, string> {
  reportType: ReportTypes.ALLPROTOCOLS;
}

export type ReportParams =
  | ResearchLandscapeReportParams
  | ResearchInvestmentParams
  | AllProtocolsParams
  | IrcPerformanceParams
  | OperationalComplianceParams
  | ResearcherDemographicsParams
  | GeographicDistributionParams;
