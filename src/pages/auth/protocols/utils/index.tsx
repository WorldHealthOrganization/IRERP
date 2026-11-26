import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import {
  IProtocolForm,
  IProtocolListItem,
} from '@/interface/protocol.interface';
import { updateProtocolForm } from '@/redux/slices/protocol.slice';
import { RootState } from '@/redux/store';
import { AUTH_DASHBOARD, ROUTEMAP } from '@/route-names';
import { updateReduxFormField } from '@components/Form/utils/reduxFormField.utils';
import { UseFormReturnType } from '@mantine/form';
import { Dispatch } from '@reduxjs/toolkit';
import { deepCopy } from '@utils/objectUtils';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { createRoutePath } from '@utils/route.utils';
import { ZodError } from 'zod';

export function updateToReduxOnChange(
  values: IProtocolForm,
  {
    dispatch,
    state,
  }: { dispatch: Dispatch; state: RootState['protocol']['form'] },
) {
  // About Your Research
  const updatedAboutYourResearchValues = updateReduxFormField(
    values.about,
    deepCopy(state.about),
    'value', // this is the field name to be updated update
  );
  dispatch(
    updateProtocolForm({
      page: 'about',
      data: updatedAboutYourResearchValues,
    }),
  );

  //research_team
  const researchTeamAndContactValues = updateReduxFormField(
    values.research_team,
    deepCopy(state.research_team),
  );

  dispatch(
    updateProtocolForm({
      page: 'research_team',
      data: researchTeamAndContactValues,
    }),
  );

  //ethics
  const ethicsValues = updateReduxFormField(
    values.ethics,
    deepCopy(state.ethics),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'ethics',
      data: ethicsValues,
    }),
  );

  // Supporting Documents
  const updatedSupportDocumentsValues = updateReduxFormField(
    values.supporting_documents,
    deepCopy(state.supporting_documents),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'supporting_documents',
      data: updatedSupportDocumentsValues,
    }),
  );

  // Methodology
  const methodologyValues = updateReduxFormField(
    values.methodology,
    deepCopy(state.methodology),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'methodology',
      data: methodologyValues,
    }),
  );

  // Implementation Plan
  const updatedImplementationPlanValues = updateReduxFormField(
    values.implementation_plan,
    deepCopy(state.implementation_plan),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'implementation_plan',
      data: updatedImplementationPlanValues,
    }),
  );

  // sponsor and budget
  const updateSponsorAndBudgetValues = updateReduxFormField(
    values.sponsorship_budget,
    deepCopy(state.sponsorship_budget),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'sponsorship_budget',
      data: updateSponsorAndBudgetValues,
    }),
  );

  // Routing
  const routingValues = updateReduxFormField(
    values.routing,
    deepCopy(state.routing),
    'value',
  );
  dispatch(
    updateProtocolForm({
      page: 'routing',
      data: routingValues,
    }),
  );
}

// Set Zod Errors to Form
export function setZodErrorsToForm<T>(
  form: UseFormReturnType<T>,
  error: ZodError,
  options?: { prefix?: string },
) {
  const { prefix } = options || {};
  error.issues.forEach((issue, index) => {
    let path = issue.path.map(String).join('.');
    if (prefix) {
      path = `${prefix}.${path}`;
    }
    if (index === 0) {
      form.getInputNode(path)?.focus();
    }
    form.setFieldError(path, issue.message);
  });
}

export function getSubmissionRedirectPath(
  isDraft: boolean,
  {
    id,
    type: submissionType,
  }: {
    id: ID;
    type: PROTOCOL_FORM_SUBMISSION_TYPE;
  },
): string {
  const protocolViewRoute = getProtocolViewRoute({
    id: id as ID,
    status: PROTOCOL_STATUS.INITIAL_SCREENING,
  } as IProtocolListItem);

  if (isDraft) {
    return AUTH_DASHBOARD;
  } else if (submissionType === PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL) {
    return protocolViewRoute;
  } else {
    return createRoutePath(
      {
        id,
        type: submissionType,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
      },
      ROUTEMAP.PROTOCOL_REVIEW_ROUTE,
    );
  }
}
