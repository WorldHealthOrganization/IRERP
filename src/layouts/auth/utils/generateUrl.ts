import { ROUTEMAP } from '@/route-names';
import { TUrl } from '@/validations/notification.validation';

// Params sent as the query string rather than path segments
// (`thread` only appears in notifications sent before the message drawer)
const QUERY_PARAMS = ['irc', 'messages', 'thread'] as const;

export default function generateUrl(params: TUrl) {
  const route = ROUTEMAP[params.route_key as keyof typeof ROUTEMAP] || '';
  const path =
    route &&
    route.replace(/:\w+/g, (match) => {
      const key = match.slice(1) as keyof TUrl;
      const value = params[key];
      return value ? (value as string) : match;
    });
  const query = new URLSearchParams();
  QUERY_PARAMS.forEach((key) => {
    if (params[key]) query.set(key, String(params[key]));
  });
  return path && query.size ? `${path}?${query}` : path;
}
