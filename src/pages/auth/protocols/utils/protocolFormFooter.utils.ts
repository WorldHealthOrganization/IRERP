import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import { AUTH_DASHBOARD } from '@/route-names';
import { Location, NavigateFunction } from 'react-router-dom';
import { handleOpenProtocolSubmissionModal } from '../components/ProtocolSubmissionModal';

export function formNavigator(
  step: PROTOCOL_FORM_ROUTE_STEPS | undefined,
  steps: PROTOCOL_FORM_ROUTE_STEPS[],
  options: {
    id?: ID;
    navigate: NavigateFunction;
    location: Location;
    direction?: 'forward' | 'backward';
  },
) {
  const { navigate, location, direction = 'backward', id } = options;
  let pathName = location.pathname.replace(/\/$/, ''); // Trim trailing slash

  if (pathName.includes(PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH)) {
    const segments = pathName.split('/');
    const lastSegment = segments[segments.length - 1];
    const secondLastSegment = segments[segments.length - 2];

    // Check if last segment is a step, and no ID is currently present
    const isStep = steps.includes(lastSegment as PROTOCOL_FORM_ROUTE_STEPS);
    const hasId = isStep
      ? false
      : steps.includes(secondLastSegment as PROTOCOL_FORM_ROUTE_STEPS);

    // If it's a step and no ID is present, append the ID
    if (isStep && !hasId && id) {
      pathName += `/${id}`;
    }
  }
  if (
    direction === 'forward' &&
    steps.indexOf(step as PROTOCOL_FORM_ROUTE_STEPS) === steps.length - 1
  ) {
    handleOpenProtocolSubmissionModal();
    return;
  }

  if (step) {
    if (direction === 'backward' && steps.indexOf(step) > 0) {
      navigate(pathName.replace(step, steps[steps.indexOf(step) - 1]), {
        replace: true,
      });
    } else if (
      direction === 'forward' &&
      steps.indexOf(step) < steps.length - 1
    ) {
      navigate(pathName.replace(step, steps[steps.indexOf(step) + 1]), {
        replace: true,
      });
    } else {
      navigate(AUTH_DASHBOARD, { replace: true });
    }
  }
}
