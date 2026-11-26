import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import useDropdownOptions from '@hooks/useDropdownOptions';
import { UseFormReturnType } from '@mantine/form';
import { useCallback } from 'react';
import protocolFormContext from '../contexts/protocolFormContext';

const { useProtocolFormContext } = protocolFormContext;

export enum PROTOCOL_ROLES {
  PI = 'principal_investigator',
  STD_RESEARCHER = 'student_researcher',
  CO_INVESTIGATOR = 'co_investigator',
}

export default function useProtocolRole() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const piRoles = [PROTOCOL_ROLES.PI, PROTOCOL_ROLES.STD_RESEARCHER];
  const api = useDropdownOptions({
    type: DropdownType.ROLE_IN_RESEARCH,
  });

  const getRoleKey = useCallback(
    (role?: unknown): PROTOCOL_ROLES => {
      const checkingRole = role || String(form.getValues().research_team?.role);
      return api[0].find((i) => {
        return String(i.value) === String(checkingRole);
      })?.key as PROTOCOL_ROLES;
    },
    [api],
  );

  const isPiRole = useCallback(
    (role?: unknown) => {
      return piRoles.includes(getRoleKey(role));
    },
    [getRoleKey],
  );

  const isStudent = useCallback(
    (role?: unknown) => {
      const checkingRole = role || form.getValues().research_team?.role;
      return getRoleKey(checkingRole) === PROTOCOL_ROLES.STD_RESEARCHER;
    },
    [form.getValues().research_team?.role, getRoleKey],
  );

  const showOtherRoleField = useCallback(
    () =>
      form.getValues()?.research_team?.role === 'OTHER' ||
      (!form.getValues()?.research_team?.role &&
        form.getValues()?.research_team?.role_other),
    [
      form.getValues()?.research_team?.role,
      form.getValues()?.research_team?.role_other,
    ],
  );

  const isStudentResearch = useCallback(() => {
    return form.getValues()?.research_team?.is_student_research === 'true';
  }, [form.getValues()?.research_team?.is_student_research]);

  return {
    api,
    piRoles,
    getRoleKey,
    isPiRole,
    isStudent,
    showOtherRoleField,
    isStudentResearch,
  };
}
