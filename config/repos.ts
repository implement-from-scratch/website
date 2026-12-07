/**
 * Guides shown on the website, in the suggested reading order.
 *
 * A repository appears only if it is listed here and has a docs/ folder.
 * `pillar` groups guides by topic and picks their accent color.
 * `summary` is one short line shown in the learning path.
 * `after` lists the guides to read first (the roadmap's arrows).
 * `variantOf` marks a port of another guide into a different language.
 */
export type Pillar = 'foundations' | 'networking' | 'data' | 'tooling';

export type Language = 'C' | 'Rust';

export interface GuideConfig {
  name: string;
  pillar: Pillar;
  summary: string;
  /** Guides worth reading first; the roadmap draws an arrow from each. */
  after?: string[];
  /** The implementation language; C when not given. */
  language?: Language;
  /**
   * Set on a port of another guide (for example the Rust version of a C
   * guide). A port is not listed on its own: it appears as a language
   * choice on the original guide's pages.
   */
  variantOf?: string;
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
    after: ['ls-c'],
    pillar: 'foundations',
    summary: 'Processes, file descriptors, pipes, and signals.',
  },
  {
    name: 'memory-allocator-c',
    after: ['ls-c'],
    pillar: 'foundations',
    summary: 'Where `malloc` gets memory, and how it hands it out.',
  },
  {
    name: 'slab-allocator-c',
    after: ['memory-allocator-c'],
    pillar: 'foundations',
    summary: 'Object caches as kernels build them: slabs, constructors, coloring.',
  },
  {
    name: 'tcp-server-c',
    after: ['shell-c'],
    pillar: 'networking',
    summary: 'Sockets and a non-blocking `epoll` event loop.',
  },
  {
    name: 'http-server-c',
    after: ['tcp-server-c'],
    pillar: 'networking',
    summary: 'HTTP/1.1 on that event loop: parsing, safe paths, `sendfile`.',
  },
  {
    name: 'tcp-server-rust',
    pillar: 'networking',
    summary: 'The same echo server in Rust: epoll through FFI, ownership instead of free.',
    language: 'Rust',
    variantOf: 'tcp-server-c',
  },
  {
    name: 'http-server-rust',
    pillar: 'networking',
    summary: 'The same file server in Rust: requests that borrow the buffer, sendfile through FFI.',
    language: 'Rust',
    variantOf: 'http-server-c',
  },
  {
    name: 'kv-store-c',
    after: ['tcp-server-c'],
    pillar: 'data',
    summary: 'A Redis-protocol store: hash table, append-only log, crash recovery.',
  },
  {
    name: 'kv-store-rust',
    pillar: 'data',
    summary: 'The same store in Rust: a hash table of boxed chains, replay with a closure.',
    language: 'Rust',
    variantOf: 'kv-store-c',
  },
  {
    name: 'bytecode-vm-c',
    after: ['memory-allocator-c'],
    pillar: 'tooling',
    summary: 'A small language: lexer, Pratt parser, bytecode compiler, stack VM.',
  },
  {
    name: 'dns-resolver-c',
    after: ['tcp-server-c'],
    pillar: 'networking',
    summary: 'Ask the root, follow referrals: an iterative DNS resolver with EDNS(0) and a TTL cache.',
  },
  {
    name: 'btree-store-c',
    after: ['kv-store-c'],
    pillar: 'data',
    summary: 'Data on disk: pages, a B+tree that splits and merges, a free list, and a crash-safe journal.',
  },
  {
    name: 'debugger-c',
    after: ['shell-c'],
    pillar: 'tooling',
    summary: 'ptrace, int3 breakpoints, ELF symbols, and a backtrace through frame pointers.',
  },
  {
    name: 'container-runtime-c',
    after: ['shell-c'],
    pillar: 'foundations',
    summary: 'Namespaces, pivot_root, overlay layers, a veth bridge, cgroups, seccomp, and rootless mode.',
  },
  {
    name: 'compiler-c',
    after: ['bytecode-vm-c'],
    pillar: 'tooling',
    summary: 'A C subset to x86-64 assembly: lexer, typed AST, and a stack-machine code generator.',
  },
  {
    name: 'filesystem-c',
    after: ['btree-store-c'],
    pillar: 'data',
    summary: 'An ext2-style file system in a disk image: inodes, block maps, directories, fsck.',
  },
  {
    name: 'raft-c',
    after: ['kv-store-c'],
    pillar: 'data',
    summary: 'Raft consensus: elections, log replication, persistence, tested under simulated failures.',
  },
  {
    name: 'tcp-ip-stack-c',
    after: ['tcp-server-c'],
    pillar: 'networking',
    summary: 'ARP, IPv4, ICMP, UDP, and TCP in user space on a TAP device, against the Linux kernel.',
  },
];

export const repos = GUIDES.map((guide) => guide.name);

export function getGuideConfig(name: string): GuideConfig | undefined {
  return GUIDES.find((guide) => guide.name === name);
}
