import { ProtocolSettingConfigurationType } from '@/interface/protcolSettingsConfiguration.interface';
import { t } from 'i18next';

type PROTOCOl_SETTINGS_FIELD_TYPE = {
  id: ProtocolSettingConfigurationType;
  title: string;
  pageTitle: string;
  addBtn: string;
  placeholder: string;
  pageDesc: string;
  desc: string;
  subDesc: string;
  url: string;
  deleteTitle: string;
  successText: string;
  errorText: string;
  showRequired: boolean;
};

export const PROTOCOl_SETTINGS_FIELD: PROTOCOl_SETTINGS_FIELD_TYPE[] = [
  {
    id: ProtocolSettingConfigurationType.SUPPORTING_DOCUMENTS,

    title: t('protocolSettingFields.supportingDocuments.title'),
    pageTitle: t('protocolSettingFields.supportingDocuments.pageTitle'),
    pageDesc: t('protocolSettingFields.supportingDocuments.pageDesc'),
    placeholder: t('protocolSettingFields.supportingDocuments.placeholder'),
    addBtn: t('protocolSettingFields.supportingDocuments.addBtn'),
    url: '/protocols/document-configs/',
    deleteTitle: t('protocolSettingFields.supportingDocuments.deleteTitle'),
    successText: t('protocolSettingFields.supportingDocuments.successText'),
    errorText: t('protocolSettingFields.supportingDocuments.errorText'),
    desc: t('protocolSettingFields.supportingDocuments.desc'),
    subDesc: t('protocolSettingFields.supportingDocuments.subDesc'),
    showRequired: true,
  },
  {
    id: ProtocolSettingConfigurationType.SUBMISSION_CHECKLIST,
    title: t('protocolSettingFields.submissionChecklist.title'),
    pageTitle: t('protocolSettingFields.submissionChecklist.pageTitle'),
    pageDesc: t('protocolSettingFields.submissionChecklist.pageDesc'),
    placeholder: t('protocolSettingFields.submissionChecklist.placeholder'),
    addBtn: t('protocolSettingFields.submissionChecklist.addBtn'),
    url: '/protocols/checklist-configs/',
    deleteTitle: t('protocolSettingFields.submissionChecklist.deleteTitle'),
    successText: t('protocolSettingFields.submissionChecklist.successText'),
    errorText: t('protocolSettingFields.submissionChecklist.errorText'),
    desc: t('protocolSettingFields.submissionChecklist.desc'),
    subDesc: t('protocolSettingFields.submissionChecklist.subDesc'),
    showRequired: false,
  },
];
