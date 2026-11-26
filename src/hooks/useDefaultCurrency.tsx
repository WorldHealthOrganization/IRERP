import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';

export function useDefaultCurrency(): string {
  const settings = useAppSettings('general');
  const systemCountry = (
    settings?.settings?.system_country as string
  )?.toLowerCase();

  const uniqueCurrencyCodes = Array.from(
    new Map(currencyCodes.map((c) => [c.currency_code, c])).values(),
  );

  const defaultCurrency = uniqueCurrencyCodes.find(
    (c) => c.country_code.toLowerCase() === systemCountry,
  );

  return defaultCurrency?.currency_code || 'NPR';
}
