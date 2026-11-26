export const getDefaultStatusForRole = (role: string) => {
  switch (role) {
    case 'admin':
    case 'secretary':
    case 'secretary_admin':
      return 'new_submission';

    case 'member':
    case 'chairman':
      return 'under_review';

    default:
      return 'new_submission';
  }
};
