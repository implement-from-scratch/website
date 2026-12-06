import { ReactNode } from 'react';

/**
 * Underlines its children with a hand-drawn orange stroke, like a word
 * underlined twice in a notebook. Matches the rough.js diagrams.
 */
export default function Scribble({ children }: { children: ReactNode }) {
  return (
    <span className="scribble">
      {children}
      <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M2 9.5 C 38 4.5, 82 3.5, 122 5.8 S 182 9.2, 198 6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M10 13.4 C 52 9.8, 104 9.1, 150 10.6 S 186 12.4, 194 11.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
    </span>
  );
}
