import { t } from '@utils/translation';
import { z } from 'zod';

export const deleteIrcSchema = z.object({
  note: z.string().min(1, { message: t('deleteIrcModal.errorMsg') }),
});

export type TDeleteIrc = z.infer<typeof deleteIrcSchema>;
