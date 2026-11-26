import {
  IAboutYourResearch,
  TAboutYourResearchForm,
} from '@/interface/protocol.interface';
import { deepCopy, isSomeNull } from '@utils/objectUtils';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getAboutYourResearchValues(
  data: IAboutYourResearch | null | undefined,
): TAboutYourResearchForm {
  if (!data) return protocolInitialValues.about;
  return produce(
    deepCopy(data) as unknown as TAboutYourResearchForm,
    (draft) => {
      draft.secondary_ids =
        draft.secondary_ids?.filter((item) => !isSomeNull(item)) || [];
    },
  );
}

export function transformAboutYourResearchValues(
  values: TAboutYourResearchForm,
) {
  return produce(
    deepCopy(values) as unknown as TAboutYourResearchForm,
    (draft) => {
      draft.secondary_ids =
        draft.secondary_ids?.filter((item) => !isSomeNull(item)) || [];
    },
  );
}
