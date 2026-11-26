import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import { createRoutePath } from '@utils/route.utils';
import { NavigateFunction } from 'react-router-dom';

interface NavigateFormBySidebarProps {
  navigate: NavigateFunction;
  protocolId: string;
  step: PROTOCOL_FORM_ROUTE_STEPS;
  type: PROTOCOL_FORM_SUBMISSION_TYPE;
}
export function navigateFormBySidebar({
  navigate,
  protocolId,
  step,
  type,
}: NavigateFormBySidebarProps) {
  navigate(
    createRoutePath(
      {
        type: type,
        step: step,
        id: protocolId,
      },
      PROTOCOL_SUBMISSION_FORM_ROUTE,
    ),
  );
}
