import { TProtocolSettingFormSchema } from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useTranslation from '@hooks/useTranslation';

export default function ProtocolReviewDeadline({
  form,
}: PropsWithForm<TProtocolSettingFormSchema>) {
  const { t } = useTranslation();

  return (
    <>
      <FormElements
        w="35%"
        type="number"
        label={<Translation tkey="protocolSettingFields.reviewDays.label" />}
        placeholder={t('protocolSettingFields.reviewDays.placeholder')}
        {...form.getInputProps('review_deadline_days')}
      />
      <HelperText
        helperText={
          <Translation tkey="protocolSettingFields.reviewDays.helperText" />
        }
      />
    </>
  );
}
