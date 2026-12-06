import { Fragment } from 'react';

/**
 * Renders a title or short text that may contain Markdown inline code
 * ("Unix `ls` Command in Pure C"): the backtick spans become <code>.
 */
export default function InlineText({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="inline-code">
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

/** The same text without Markdown backticks, for plain-text places (search, titles). */
export function plainText(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1');
}
