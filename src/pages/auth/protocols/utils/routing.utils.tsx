import {
  IProtocolRouting,
  TProtocolRoutingForm,
} from '@/interface/protocol.interface';
import { deepCopy } from '@utils/objectUtils';
import { produce } from 'immer';
import { protocolInitialValues } from '../forms/constants';

export function getProtocolRoutingValues(
  data: IProtocolRouting | null | undefined,
): TProtocolRoutingForm {
  if (!data) return protocolInitialValues.routing;
  return produce(
    deepCopy(data) as unknown as TProtocolRoutingForm,
    (_draft) => {},
  );
}

export const transformProtocolRoutingValues = (
  methodology: TProtocolRoutingForm,
) => {
  return produce(deepCopy(methodology), (_draft) => {});
};
