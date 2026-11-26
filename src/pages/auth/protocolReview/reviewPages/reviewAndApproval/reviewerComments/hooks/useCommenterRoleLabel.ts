import { ROLES } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import { REVIEWER_COMMENTS_PREFIX } from '../constants';
import { TPersonRole } from '../types';

export default function useCommenterRoleLabel() {
  const { t } = useTranslation();
  return (role: TPersonRole, number?: number) => {
    switch (role) {
      case ROLES.SITE_SECRETARY:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.siteSecretary`);
      case ROLES.SECRETARY:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.secretary`);
      case ROLES.ASSISTANT_SECRETARY:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.assistantSecretary`);
      case ROLES.CHAIRMAN:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.chairman`);
      case ROLES.ADMIN:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.admin`);
      case ROLES.SUBMITTER:
        return t(`${REVIEWER_COMMENTS_PREFIX}.roles.submitter`);
      default:
        return number
          ? t(`${REVIEWER_COMMENTS_PREFIX}.roles.reviewerNumber`, { number })
          : t(`${REVIEWER_COMMENTS_PREFIX}.roles.reviewer`);
    }
  };
}
