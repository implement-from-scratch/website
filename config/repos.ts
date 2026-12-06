/**
 * Guides shown on the website, in the suggested reading order.
 *
 * A repository appears only if it is listed here and has a docs/ folder.
 * `pillar` groups guides by topic and picks their accent color.
 * `summary` is one short line shown in the learning path.
 */
export type Pillar = 'foundations' | 'networking' | 'data' | 'tooling';

export interface GuideConfig {
  name: string;
  pillar: Pillar;
  summary: string;
}

export interface PillarInfo {
  label: string;
  /** CSS variable holding the pillar's pastel color. */
  color: string;
}

export const PILLARS: Record<Pillar, PillarInfo> = {
  foundations: { label: 'Foundations', color: 'var(--orange)' },
  networking: { label: 'Networking', color: 'var(--blue)' },
  data: { label: 'Data Systems', color: 'var(--green)' },
  tooling: { label: 'Tooling', color: 'var(--violet)' },
};

export const GUIDES: GuideConfig[] = [
  {
    name: 'ls-c',
    pillar: 'foundations',
    summary: 'System calls, inodes, and directories: rebuild `ls`.',
  },
  {
    name: 'shell-c',
    pillar: 'foundations',
    summary: 'Processes, file descriptors, pipes, and signals.',
  },
  {
    name: 'memory-allocator-c',
    pillar: 'foundations',
    summary: 'Where `malloc` gets memory, and how it hands it out.',
  },
  {
    name: 'slab-allocator-c',
    pillar: 'foundations',
    summary: 'Object caches as kernels build them: slabs, constructors, coloring.',
  },
  {
    name: 'tcp-server-c',
    pillar: 'networking',
    summary: 'Sockets and a non-blocking `epoll` event loop.',
  },
  {
    name: 'http-server-c',
    pillar: 'networking',
    summary: 'HTTP/1.1 on that event loop: parsing, safe paths, `sendfile`.',
  },
  {
    name: 'kv-store-c',
    pillar: 'data',
    summary: 'A Redis-protocol store: hash table, append-only log, crash recovery.',
  },
  {
    name: 'bytecode-vm-c',
    pillar: 'tooling',
    summary: 'A small language: lexer, Pratt parser, bytecode compiler, stack VM.',
  },
];

export const repos = GUIDES.map((guide) => guide.name);

export function getGuideConfig(name: string): GuideConfig | undefined {
  return GUIDES.find((guide) => guide.name === name);
}
