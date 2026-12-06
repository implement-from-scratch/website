import Link from 'next/link';
import type { GuideSummary } from '@/lib/site';

interface Props {
  guide: GuideSummary;
}

/**
 * The guide's implementation language. When the guide also exists in other
 * languages, a segmented control that links to each version's guide page.
 */
export default function LanguageSwitch({ guide }: Props) {
  if (guide.variants.length < 2) {
    return <span className="chip">{guide.language}</span>;
  }
  return (
    <nav
      aria-label="Implementation language"
      className="inline-flex overflow-hidden rounded-md border-[1.5px] border-edge-strong bg-surface shadow-sm"
      data-testid="language-switch"
    >
      {guide.variants.map((variant, i) => {
        const current = variant.name === guide.name;
        return (
          <Link
            key={variant.name}
            href={`/${variant.name}`}
            aria-current={current ? 'page' : undefined}
            className={`flex min-h-[44px] items-center px-4 text-[13px] font-extrabold transition-colors ${
              i > 0 ? 'border-s-[1.5px] border-edge-strong' : ''
            } ${current ? 'bg-ink text-surface' : 'text-ink-2 hover:bg-[var(--hover)] hover:text-ink'}`}
          >
            {variant.language}
          </Link>
        );
      })}
    </nav>
  );
}
