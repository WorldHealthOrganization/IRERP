export type PaymentSetting = {
  id: ID;
  fee_slabs: {
    id: ID;
    index: number;
    max_amount: string;
    percentage: string;
    config: number;
  }[];

  condition: string;
  min_amount: string | null;
  max_amount: string | null;
  fee_amount: string | null;
  is_student_research: boolean;
  is_foreigner: boolean;
  is_foreign_institute: boolean;
  is_percentage: boolean;
  is_self_funded: boolean;
  currency: string;
};

export type PaymentSettingsForm = {
  researcherForeign: PaymentSetting[];
  researcherNational: PaymentSetting[];
  studentForeign: PaymentSetting[];
  studentNational: PaymentSetting[];
  researcherForeignUSD: PaymentSetting[];
  researcherNationalUSD: PaymentSetting[];
  studentForeignUSD: PaymentSetting[];
  studentNationalUSD: PaymentSetting[];
};
