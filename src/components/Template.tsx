import { Fragment, type ReactNode } from 'react';

/**
 * Nilai placeholder. Bentuk fungsi menerima tanda baca yang menempel tepat setelah
 * placeholder (misalnya "." di "{group}."), supaya tanda baca itu bisa ikut dirender
 * di dalam elemen blok dan tidak jatuh sendirian ke baris baru.
 */
export type TemplateValue = ReactNode | ((trailingPunctuation: string) => ReactNode);

const PLACEHOLDER = /^\{(\w+)\}$/;
const LEADING_PUNCTUATION = /^[.,!?:;]+/;

/**
 * Tampilkan copy berplaceholder seperti "{name} kirim {count} foto", dengan tiap
 * placeholder diganti elemen React. Placeholder yang tidak punya nilai dibiarkan apa adanya.
 */
export function Template({
  text,
  values,
}: {
  text: string;
  values: Record<string, TemplateValue>;
}) {
  const parts = text.split(/(\{\w+\})/);
  const nodes: ReactNode[] = [];

  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index] ?? '';
    const key = PLACEHOLDER.exec(part)?.[1];
    const value = key !== undefined ? values[key] : undefined;

    if (value === undefined) {
      nodes.push(<Fragment key={index}>{part}</Fragment>);
    } else if (typeof value === 'function') {
      const next = parts[index + 1] ?? '';
      const trailing = LEADING_PUNCTUATION.exec(next)?.[0] ?? '';
      if (trailing) parts[index + 1] = next.slice(trailing.length);
      nodes.push(<Fragment key={index}>{value(trailing)}</Fragment>);
    } else {
      nodes.push(<Fragment key={index}>{value}</Fragment>);
    }
  }

  return <>{nodes}</>;
}
