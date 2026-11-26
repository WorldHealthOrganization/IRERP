import { rem, Stack } from '@mantine/core';
import Copi from './CoPi';
import SuperVisor from './SuperVisor';
import CoInvestigator from './coInvestigator';
import PrincipalInvestigator from './principalInvestigator';
import PublicContactPerson from './publicContactPerson';
import ScientificContactPerson from './scientificContactPerson';

export default function ResearchTeams() {
  return (
    <Stack gap={rem(4)}>
      <SuperVisor />

      <PrincipalInvestigator />

      <Copi />
      <CoInvestigator />
      <PublicContactPerson />
      <ScientificContactPerson />
    </Stack>
  );
}
