import { TFollowUps } from '@/validations/followup.validation';
import { Divider, Group, rem, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import AccrediationOldNewValue from './AccrediationOldNewValue';
import AddressOldNewValue from './AddressOldNewValue';
import FileOldNewValue from './components/FileOldNewValue';
import ContactPersonOldNewValue from './ContactPersonOldNewValue';
import { JuridictionScopeOldNewValue } from './JuridictionScopeOldNewValue';
import MembersOldNewValue from './MembersOldNewValue';
import { NonStudentResearchActivityOldNewValue } from './NonStudentResearchActivity';
import { ResearchActivityOldNewValue } from './ResearchActivityOldNewValue';
import ResearchConductedOldNewValue from './ResearchConductedOldNewValue';
import ResearchScopeOldNewValue from './ResearchScopeOldNewValue';
import {
  convertBoolToYesNo,
  filterUpdatedFollowUpFields,
} from './utils/checkUpdatedValue.utils';

type TSectionProps = { data: TFollowUps; 'data-testid'?: string };

const SECTION_COMPONENTS: Record<string, React.FC<TSectionProps>> = {
  research_scope: ResearchScopeOldNewValue,
  juridiction_scope: JuridictionScopeOldNewValue,
  research_activity: ResearchActivityOldNewValue,
  non_student_research_activity: NonStudentResearchActivityOldNewValue,
  contact_person: ContactPersonOldNewValue,
  director: ContactPersonOldNewValue,
  address: AddressOldNewValue,
};

const SECTION_TEST_IDS: Record<string, string> = {
  research_scope: 'research-scope-component',
  juridiction_scope: 'juridiction-scope-component',
  research_activity: 'research-activity-component',
  non_student_research_activity: 'non-student-research-component',
  contact_person: 'contact-person-component',
  director: 'contact-person-component',
};

// Helper component for rendering individual fields
const FollowUpField = ({ field }: { field: TFollowUps['fields'][number] }) => {
  const fieldName = field?.field_name as string;
  const oldValue = field?.value?.[fieldName];
  const newValue = field?.updated_value?.[fieldName];
  if (fieldName === 'accreditation') {
    // Accreditation values are arrays; the follow-up schema types values loosely
    type TAccreditations = React.ComponentProps<
      typeof AccrediationOldNewValue
    >['oldValue'];
    return (
      <AccrediationOldNewValue
        data-testid="accreditation-component"
        oldValue={oldValue as unknown as TAccreditations}
        newValue={newValue as unknown as TAccreditations}
      />
    );
  }

  if (fieldName === 'research_types') {
    return (
      <ResearchConductedOldNewValue
        data-testid="research-conducted-component"
        data={field}
      />
    );
  }

  // Check if value is object (either old or new)
  const isObjectValue =
    (oldValue && typeof oldValue === 'object') ||
    (newValue && typeof newValue === 'object');

  if (isObjectValue) {
    if (!isNaN(Number(fieldName))) {
      return (
        <MembersOldNewValue data-testid="members-component" data={field} />
      );
    }
    // If it's an array (likely files) - checking either old or new value transparency
    const isArrayValue = Array.isArray(oldValue) || Array.isArray(newValue);
    if (isArrayValue) {
      return (
        <Stack data-testid={`field-container-${fieldName}`}>
          <FileOldNewValue data={field} />
        </Stack>
      );
    }
  }

  return (
    <Group gap={0} data-testid={`field-${fieldName}`}>
      <Text size="caption_m" fw={400}>
        {normalizeSnakeCase(fieldName)}
        {' - '}
        <Text component="span" size="caption_m" fw={400} c="gray">
          {newValue !== undefined && newValue !== null && (
            <>{normalizeSnakeCase(String(newValue))} </>
          )}
          <Text
            component="span"
            size="caption_m"
            fw={400}
            c="gray"
            style={{ textDecoration: 'line-through' }}
            data-testid={`old-value-${fieldName}`}
          >
            {oldValue !== undefined &&
              oldValue !== null &&
              normalizeSnakeCase(String(oldValue))}
          </Text>
        </Text>
      </Text>
    </Group>
  );
};

const FollowUpOldNewValue = ({ item }: { item: TFollowUps }) => {
  const filteredFollowUp = filterUpdatedFollowUpFields(item, [
    'website',
    'scope_non_intervention',
    'scope_intervention',
  ]);
  const followUp = convertBoolToYesNo(filteredFollowUp);

  if (!followUp?.fields || followUp.fields.length === 0) return null;

  const SectionComponent = SECTION_COMPONENTS[followUp.section as string];

  return (
    <>
      <Divider c="gray" my={rem(16)} />
      <Stack gap={0} data-testid="follow-up-container">
        {SectionComponent ? (
          <SectionComponent
            data={followUp}
            data-testid={SECTION_TEST_IDS[followUp.section as string]}
          />
        ) : (
          followUp.fields.map((f, index) => (
            <FollowUpField key={index} field={f} />
          ))
        )}
      </Stack>
    </>
  );
};

export default FollowUpOldNewValue;
