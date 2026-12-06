'use client';

import { isValidElement, ReactNode, useRef, useState } from 'react';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import HandDrawnDiagram from '@/components/HandDrawnDiagram';
import MermaidDiagram from '@/components/MermaidDiagram';
import { isAsciiDiagram } from '@/lib/ascii-diagram';

interface MDXClientProps {
  source: MDXRemoteSerializeResult;
  repoName: string;
  branch: string;
  skipFirstHeading?: boolean;
}

const PLAIN_LANGUAGES = new Set(['', 'text', 'txt', 'plaintext', 'plain', 'ascii', 'diagram']);

/**
 * Recovers the raw text of a code block. rehype-pretty-code wraps each line in
 * a span with data-line, so join those with newlines.
 */
function codeText(node: ReactNode): string {
  const lines: string[] = [];
  let sawLines = false;
  const plain = (n: ReactNode): string => {
    if (typeof n === 'string' || typeof n === 'number') return String(n);
    if (Array.isArray(n)) return n.map(plain).join('');
    if (isValidElement(n)) return plain((n.props as { children?: ReactNode }).children);
    return '';
  };
  const walk = (n: ReactNode) => {
    if (Array.isArray(n)) {
      n.forEach(walk);
    } else if (isValidElement(n)) {
      const props = n.props as { children?: ReactNode; 'data-line'?: unknown };
      if (props['data-line'] !== undefined) {
        sawLines = true;
        lines.push(plain(props.children));
      } else {
        walk(props.children);
      }
    }
  };
  walk(node);
  return sawLines ? lines.join('\n') : plain(node);
}

function slugify(children: ReactNode): string {
  return codeText(children)
    .toLowerCase()
    .replace(/[`'"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function CopyButton({ getText }: { getText: () => string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(getText());
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* Clipboard unavailable (insecure context); nothing to do. */
        }
      }}
      className="chip absolute right-3 top-3 z-10 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
      aria-label="Copy code"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function CodeBlock({ children, className, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const preRef = useRef<HTMLPreElement>(null);
  const language = String((props as Record<string, unknown>)['data-language'] ?? '');
  const raw = codeText(children);

  if (language === 'mermaid' || className === 'mermaid') {
    return <MermaidDiagram code={raw.trim()} />;
  }
  if (PLAIN_LANGUAGES.has(language) && isAsciiDiagram(raw)) {
    return <HandDrawnDiagram source={raw} />;
  }

  return (
    <div className="group relative my-6">
      <CopyButton getText={() => preRef.current?.innerText ?? raw} />
      <pre ref={preRef} className={className} {...props}>
        {children}
      </pre>
    </div>
  );
}

export default function MDXClient({ source, repoName, branch, skipFirstHeading = false }: MDXClientProps) {
  const rawUrl = (path: string) =>
    `https://raw.githubusercontent.com/implement-from-scratch/${repoName}/${branch}/${path}`;

  const components = {
    pre: CodeBlock,
    h1: ({ children, ...props }: any) => (
      <h1 id={slugify(children)} {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2 id={slugify(children)} {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3 id={slugify(children)} {...props}>
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: any) => (
      <h4 id={slugify(children)} {...props}>
        {children}
      </h4>
    ),
    img: ({ src, alt, ...props }: any) => {
      let url = src;
      if (src && !/^(https?:|\/|#|data:)/.test(src)) {
        url = rawUrl(src.startsWith('docs/') ? src : `docs/${src}`);
      }
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={url} alt={alt ?? ''} {...props} className="my-6 max-w-full rounded-lg border border-edge" />;
    },
    a: ({ href, children, ...props }: any) => {
      let url = href;
      if (href && !/^(https?:|\/|#|mailto:)/.test(href)) {
        // Links between chapters stay on the site; other files go to GitHub.
        const chapter = href.replace(/^\.\//, '').match(/^(?:docs\/)?(\d+[^/]*?)\.md(#.*)?$/);
        url = chapter ? `/${repoName}/${chapter[1]}${chapter[2] ?? ''}` : rawUrl(href.replace(/^\.\//, ''));
      }
      return (
        <a href={url} {...props}>
          {children}
        </a>
      );
    },
    table: ({ children, ...props }: any) => (
      <div className="card-flat my-6 overflow-x-auto">
        <table {...props}>{children}</table>
      </div>
    ),
  };

  return (
    <div className={`prose-ifs ${skipFirstHeading ? 'skip-first-heading' : ''}`}>
      <MDXRemote {...source} components={components} />
    </div>
  );
}
