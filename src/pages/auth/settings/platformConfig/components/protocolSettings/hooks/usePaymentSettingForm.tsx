import {
  PaymentSetting,
  PaymentSettingsForm,
} from '@/interface/paymentConfiguration.interface';
import { useForm } from '@mantine/form';
import { useEffect } from 'react';
import { usePaymentDetails } from './usePaymentDetails';

export default function usePaymentSettingForm() {
  const { data } = usePaymentDetails();

  function getPaymentConfigurationDetails({
    isStudent,
    isForeigner,
    currency,
  }: {
    isStudent: boolean;
    isForeigner: boolean;
    currency: string;
  }) {
    return data?.filter(
      (item) =>
        item.is_student_research === isStudent &&
        item.is_foreigner === isForeigner &&
        item.currency === currency,
    );
  }
  // Data groups (constants)
  const researcherForeignNPR = getPaymentConfigurationDetails({
    isStudent: false,
    isForeigner: true,
    currency: 'NPR',
  });

  const researcherNationalNPR = getPaymentConfigurationDetails({
    isStudent: false,
    isForeigner: false,
    currency: 'NPR',
  });

  const studentForeignNPR = getPaymentConfigurationDetails({
    isStudent: true,
    isForeigner: true,
    currency: 'NPR',
  });

  const studentNationalNPR = getPaymentConfigurationDetails({
    isStudent: true,
    isForeigner: false,
    currency: 'NPR',
  });

  const researcherForeignUSD = getPaymentConfigurationDetails({
    isStudent: false,
    isForeigner: true,
    currency: 'USD',
  });
  const researcherNationalUSD = getPaymentConfigurationDetails({
    isStudent: false,
    isForeigner: false,
    currency: 'USD',
  });

  const studentForeignUSD = getPaymentConfigurationDetails({
    isStudent: true,
    isForeigner: true,
    currency: 'USD',
  });

  const studentNationalUSD = getPaymentConfigurationDetails({
    isStudent: true,
    isForeigner: false,
    currency: 'USD',
  });

  const form = useForm<PaymentSettingsForm>({
    mode: 'controlled',
    initialValues: {
      researcherForeign: [],
      researcherNational: [],
      studentForeign: [],
      studentNational: [],
      researcherForeignUSD: [],
      researcherNationalUSD: [],
      studentForeignUSD: [],
      studentNationalUSD: [],
    },
  });

  useEffect(() => {
    if (data && Array.isArray(data)) {
      form.initialize({
        researcherForeign: researcherForeignNPR as PaymentSetting[],
        researcherNational: researcherNationalNPR as PaymentSetting[],
        studentForeign: studentForeignNPR as PaymentSetting[],
        studentNational: studentNationalNPR as PaymentSetting[],
        researcherForeignUSD: researcherForeignUSD as PaymentSetting[],
        researcherNationalUSD: researcherNationalUSD as PaymentSetting[],
        studentForeignUSD: studentForeignUSD as PaymentSetting[],
        studentNationalUSD: studentNationalUSD as PaymentSetting[],
      });
    }
  }, [data]);

  return form;
}
