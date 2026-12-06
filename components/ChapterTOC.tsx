'use client';

import { useEffect, useState } from 'react';

interface Heading {
  id: string;
  text: string;
  level: number;
}

/**
 * "On this page" list built from the rendered chapter (the Markdown renders on
 * the client, so the headings are read from the DOM), with the current section
 * highlighted while scrolling.
 */
export default function ChapterTOC({ containerId }: { containerId: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;
    const collect = () => {
      const found = Array.from(container.querySelectorAll<HTMLElement>('h2[id], h3[id]'))
        .filter((el) => el.offsetParent !== null && el.id)
        .map((el) => ({ id: el.id, text: el.textContent ?? '', level: Number(el.tagName[1]) }));
      setHeadings(found);
    };
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [containerId]);

  useEffect(() => {
    if (headings.length === 0) return;
    const onScroll = () => {
      let current = headings[0].id;
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (el && el.getBoundingClientRect().top < 120) current = heading.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label="On this page" className="sticky top-20">
      <p className="label mb-3">On this page</p>
      <ul className="space-y-0.5 border-l border-edge">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={`-ml-px block border-l-2 py-1 text-[13px] leading-snug transition-colors ${
                heading.level === 3 ? 'pl-6' : 'pl-3'
              } ${
                active === heading.id
                  ? 'border-ink font-bold text-ink'
                  : 'border-transparent text-ink-3 hover:text-ink'
              }`}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
