import { JSXElementConstructor, ReactElement } from 'react';
import { Trans } from 'react-i18next';

export default function Translation({
  tkey,
  options = {},
  components = undefined,
  prefix = '',
}: {
  tkey: string;
  options?: Record<string, unknown>;
  prefix?: string;
  components?: {
    readonly [tagName: string]: ReactElement<
      unknown,
      string | JSXElementConstructor<unknown>
    >;
  } & readonly ReactElement<unknown, string | JSXElementConstructor<unknown>>[];
}) {
  const key = prefix ? `${prefix}.${tkey}` : tkey;
  return (
    <Trans i18nKey={key} values={options} {...(components && { components })} />
  );
}
