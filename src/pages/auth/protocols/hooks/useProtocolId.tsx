import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import {
  IProtocolForm,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import { UseFormReturnType } from '@mantine/form';
import { createRoutePath } from '@utils/route.utils';
import { kebabToSnakeCase } from '@utils/stringUtils';
import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import protocolFormContext from '../contexts/protocolFormContext';

const { useProtocolFormContext } = protocolFormContext;

export default function useProtocolId(
  key: string,
  options?: { isFirstPage: boolean },
) {
  const { id, type, step } = useParams<ProtocolFormParams>();
  const navigate = useNavigate();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { isFirstPage = false } = options || {};
  const snakedStep = kebabToSnakeCase<PROTOCOL_FORM_ROUTE_STEPS>(
    step as PROTOCOL_FORM_ROUTE_STEPS,
  ) as keyof IProtocolForm;
  const protocol =
    snakedStep === 'about'
      ? form.getValues()?.[snakedStep]?.id
      : // Every other step stores the protocol id in `protocol`
        (form.getValues()?.[snakedStep] as { protocol?: ID } | undefined)
          ?.protocol;
  useEffect(() => {
    if (!id && !isFirstPage) {
      navigate(
        createRoutePath(
          {
            type: type || '',
            step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
          },
          PROTOCOL_SUBMISSION_FORM_ROUTE,
        ),
        { replace: true },
      );
    } else if (!protocol) {
      form.setFieldValue(key, id);
    }
  }, [id, protocol, step, form.getValues()?.[snakedStep]]);
}
