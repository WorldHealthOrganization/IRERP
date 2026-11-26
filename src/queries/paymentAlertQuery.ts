import useFetch from '@hooks/useFetch';
import { IListReponse } from '@/interface/api.interface';
import { IPaymentAlert } from '@/interface/protocol.interface';

const paymentAlertHistoryUrl = (protocolId: ID) =>
  `/protocols/about/${protocolId}/payment-alerts/`;

const sendPaymentAlertUrl = (protocolId: ID) =>
  `/protocols/about/${protocolId}/send-payment-alert/`;

export const paymentAlertHistoryQueryKey = (protocolId?: ID) => [
  paymentAlertHistoryUrl(protocolId as ID),
];

export const usePaymentAlertHistory = (protocolId?: ID) =>
  useFetch<'get', IListReponse<IPaymentAlert>>(
    paymentAlertHistoryUrl(protocolId as ID),
    'get',
    { enabled: !!protocolId },
  );

export const useSendPaymentAlert = (protocolId?: ID) =>
  useFetch<'post', { message: string }, { detail: string }>(
    sendPaymentAlertUrl(protocolId as ID),
    'post',
  );
