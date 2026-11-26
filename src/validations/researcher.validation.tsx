import { z } from 'zod';

export const researchInvolvementSchema = z.object({
  id: z.union([z.number(), z.string()]),
  irc: z.string().optional(),
  public_title: z.string().optional(),
  scientific_title: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  protocol_num: z.string().optional(),
  status: z.string().optional(),
  protocol_status_label: z.string().optional(),
  health_conditions: z.array(z.string()).optional(),
  procedure_coding: z.array(z.string()).optional(),
  research_domain: z.array(z.string()).optional(),
  research_area: z.array(z.string()).optional(),
  recruitment_status: z.string().optional(),
  geographic_area: z.string().optional(),
  implementing_institute: z.string().optional(),
  protocol_type: z.string().optional(),
  research_registry_number: z.string().optional(),
  research_date: z.string().optional(),
  serial_no: z.number().optional(),
});

export const researcherInstitutionSchema = z.object({
  institution_id: z.number().optional(),
  institution_name: z.string().optional(),
  institution_country: z.string().optional(),
  institution_state: z.string().optional(),
  institution_city: z.string().optional(),
  institute_nature: z.string().optional(),
  working_status: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().nullable().optional(),
});

export const technicalExpertiseItemSchema = z.object({
  id: z.number().optional(),
  is_active: z.boolean().optional(),
  protected: z.boolean().optional(),
  name: z.string().optional(),
});

export const researcherRegistrySchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  first_name: z.string().optional(),
  fullname: z.string().optional(),
  middle_name: z.string().optional(),
  last_name: z.string().optional(),
  irc_status: z.string().optional(),
  email: z.string().optional(),
  institutions: z.array(researcherInstitutionSchema).optional(),
  technical_expertise: z.array(technicalExpertiseItemSchema).optional(),
  technical_expertise_other: z.string().nullable().optional(),
  research_involvement: z.array(researchInvolvementSchema).optional(),
});

export const ResearcherRegistryFormSchema = z.object({
  first_name: z.string().optional(),
  middle_name: z.string().optional(),
  last_name: z.string().optional(),
  irc_status: z.string().optional(),
  email: z.string().optional(),
  institutions: z.array(
    z.object({ id: z.number(), institution_name: z.string() }),
  ),
  technical_expertise: z.array(z.object({ id: z.number(), name: z.string() })),
});

export type ResearcherRegistryForm = z.infer<
  typeof ResearcherRegistryFormSchema
>;
export type ResearcherRegistry = z.infer<typeof researcherRegistrySchema>;
export type ResearchInvolvementItem = z.infer<typeof researchInvolvementSchema>;
