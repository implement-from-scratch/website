/**
 * Graded exercises that match a chapter, shown under it as "Practice this".
 *
 * Keys are guide names, then chapter slugs (the docs file name without
 * `.md`). List a task only when it asks the reader to build what the chapter
 * explains; a chapter with no close match gets no entry.
 */
export type PracticeSite = 'llc' | 'bds';

export interface PracticeTask {
  site: PracticeSite;
  /** Path on the site, starting with a slash. */
  path: string;
  title: string;
}

export interface PracticeSiteInfo {
  name: string;
  origin: string;
}

export const PRACTICE_SITES: Record<PracticeSite, PracticeSiteInfo> = {
  llc: { name: 'LowLevelCraft', origin: 'https://www.lowlevelcraft.com' },
  bds: { name: 'Build Distributed Systems', origin: 'https://builddistributedsystem.com' },
};

export interface PracticePitch {
  site: PracticeSite;
  /** How the work is done, shown above the name. */
  mode: string;
  pitch: string;
  /** Counts from the site, as it states them. */
  facts: string;
  cta: string;
  /** Path on the site the button opens. */
  path: string;
  /** Background tint, a CSS color variable. */
  tint: string;
}

/** The two practice sites, as pitched under the hero on the home page. */
export const PRACTICE_PITCHES: PracticePitch[] = [
  {
    site: 'llc',
    mode: 'in the browser',
    pitch: 'Write the allocator, the lexer, the page tables and the TCP stack yourself, in C, assembly or Rust. Every submission is compiled and run against tests.',
    facts: '479 tasks · 1,975 tests',
    cta: 'Try 3 tasks, no account',
    path: '/',
    tint: 'var(--blue)',
  },
  {
    site: 'bds',
    mode: 'in your own editor',
    pitch: 'Write the nodes yourself. The tests lose, duplicate and delay messages, then check every reply.',
    facts: '445 challenges · 8 languages',
    cta: 'Start Track 1 free',
    path: '/',
    tint: 'var(--green)',
  },
];

export function pitchUrl(pitch: PracticePitch): string {
  const params = new URLSearchParams({ utm_source: 'implementfromscratch', utm_medium: 'home' });
  return `${PRACTICE_SITES[pitch.site].origin}${pitch.path}?${params}`;
}

const llc = (slug: string, title: string): PracticeTask => ({ site: 'llc', path: `/tasks/${slug}`, title });
const bds = (track: string, slug: string, title: string): PracticeTask => ({
  site: 'bds',
  path: `/tracks/${track}/tasks/${slug}`,
  title,
});

export const PRACTICE: Record<string, Record<string, PracticeTask[]>> = {
  'ls-c': {
    '03_directory_traversal': [llc('simple-directory', 'Directory operations: mkdir, rmdir, readdir')],
  },
  'shell-c': {
    '02_process_execution': [
      llc('process-simulator', 'fork() semantics in a process simulator'),
      llc('wait-waitpid', 'wait() and waitpid() for reaping children'),
    ],
    '05_pipeline_execution': [
      llc('shell-pipeline', 'Shell pipeline: connect commands with pipes'),
      llc('pipe-implementation', 'Pipes from scratch: a circular buffer with blocking reads and writes'),
    ],
    '06_signal_handling': [llc('signals', 'Signal handling for inter-process notification')],
  },
  'memory-allocator-c': {
    '02_block_structure': [llc('stack-heap-allocator', 'Stack and heap allocator with alignment')],
    '04_basic_malloc': [llc('malloc-free', 'Implement malloc and free')],
    '06_allocation_strategies': [llc('fragmentation-visualization', 'Visualize heap fragmentation')],
    '11_performance_analysis': [llc('jemalloc-tcmalloc', 'Swap in jemalloc or tcmalloc and measure')],
  },
  'slab-allocator-c': {
    '01_why_object_caches': [llc('memory-pool', 'Memory pool for fixed-size objects')],
    '04_allocating_and_freeing': [llc('slab-allocator', 'Slab allocator for fixed-size kernel objects')],
  },
  'container-runtime-c': {
    '04_layers_and_overlayfs': [llc('cow-filesystem', 'Copy-on-write file system for snapshots')],
    '10_capabilities_and_seccomp': [llc('seccomp-sandbox', 'Sandbox a program with seccomp-bpf')],
  },
  'tcp-server-c': {
    '02_tcp_protocol': [llc('tcp-handshake', 'The TCP three-way handshake with raw sockets')],
    '05_concurrent_connections': [llc('thread-pool', 'A fixed-size thread pool consuming a task queue')],
  },
  'http-server-c': {
    '02_parsing_requests': [llc('http11-server', 'An HTTP/1.1 server that serves a file')],
    '06_keep_alive_and_pipelining': [llc('http11-keepalive', 'HTTP/1.1 persistent connections')],
  },
  'dns-resolver-c': {
    '02_the_message_format': [llc('dns-resolver', 'Implement a DNS resolver')],
    '05_udp_and_tcp': [llc('udp-syscalls', 'A UDP client and server using only system calls')],
  },
  'tcp-ip-stack-c': {
    '01_a_network_stack_in_user_space': [llc('tuntap-interface', 'Drive your TCP stack through a TUN/TAP interface')],
    '02_ethernet_and_arp': [
      llc('parse-ethernet', 'Parse an Ethernet frame'),
      llc('arp-request', 'Send an ARP request with raw sockets'),
    ],
    '03_ipv4_and_checksums': [
      llc('ipv4-checksum', 'The IPv4 header checksum'),
      llc('parse-udp-icmp', 'Parse UDP datagrams and ICMP echo requests'),
    ],
    '04_tcp_segments_and_the_handshake': [
      llc('parse-tcp', 'Parse a TCP segment'),
      llc('tcp-handshake', 'The TCP three-way handshake with raw sockets'),
    ],
    '05_sending_and_windows': [llc('tcp-sliding-window', 'TCP sliding window flow control')],
    '06_receiving_in_order': [llc('tcp-data-transfer', 'TCP data transfer with sequence numbers and ACKs')],
    '07_retransmission': [llc('tcp-retransmission', 'Retransmit unacknowledged segments')],
    '08_closing': [llc('tcp-teardown', 'TCP connection teardown')],
  },
  'kv-store-c': {
    '04_the_resp_protocol': [llc('redis-resp', 'A Redis client that speaks RESP')],
    '07_the_append_only_file': [llc('write-ahead-log', 'A write-ahead log in C')],
    '08_replay_and_recovery': [llc('kv-wal-recovery', 'Crash recovery from a log and checkpoints')],
  },
  'btree-store-c': {
    '01_why_b_trees': [llc('btree-node-structure', 'B-tree node structure')],
    '02_the_pager': [llc('btree-page-cache', 'An LRU page cache for B-tree nodes')],
    '03_slotted_pages': [llc('btree-disk-pages', 'Persist a B-tree to fixed-size pages')],
    '04_searching': [llc('btree-search', 'B-tree search')],
    '05_inserting_and_splitting': [llc('btree-insert-split', 'B-tree insertion with node splitting')],
    '06_deleting': [llc('btree-delete-rebalance', 'B-tree deletion with rebalancing')],
    '08_transactions_and_the_journal': [
      llc('write-ahead-log', 'A write-ahead log in C'),
      llc('fsync-write-ordering', 'fsync and crash-safe write ordering'),
    ],
  },
  'filesystem-c': {
    '02_the_disk_layout': [llc('ext2-layout', 'The ext2 layout: superblock, inode table, block groups')],
    '03_inodes_and_block_maps': [llc('inmemory-filesystem', 'An in-memory file system built on inodes')],
    '04_reading_and_writing': [llc('byte-to-block', 'Map a byte offset to a block number')],
    '05_directories': [llc('simple-directory', 'Directory operations: mkdir, rmdir, readdir')],
  },
  'raft-c': {
    '02_a_state_machine_without_io': [bds('elector', 'task-5-1-node-states', 'Node states: leader, follower, candidate')],
    '03_leader_election': [
      bds('elector', 'task-5-3-election-timeout', 'Randomized election timeout'),
      bds('elector', 'task-5-4-request-vote', 'Handle the RequestVote RPC'),
    ],
    '04_log_replication': [
      bds('consensus', 'task-6-1-log-replication', 'Log replication'),
      bds('consensus', 'task-6-2-log-matching', 'The log matching property'),
    ],
    '05_committing': [
      bds('consensus', 'task-6-3-commitment', 'Entry commitment'),
      bds('consensus', 'task-6-5-safety', 'The election restriction'),
    ],
    '07_the_server_and_clients': [bds('store', 'task-7-2-client-routing', 'Route client requests to the leader')],
  },
  'bytecode-vm-c': {
    '03_the_lexer': [llc('basic-lexer-implementation', 'A basic lexer')],
    '04_bytecode_and_chunks': [llc('vm-design-isa', 'Design a bytecode instruction set')],
    '05_pratt_parsing': [
      llc('pratt-parser', 'A Pratt parser'),
      llc('vm-compiler', 'Compile expressions to bytecode'),
    ],
    '06_variables_and_scope': [llc('vm-local-variables', 'Local variables and closures')],
    '07_control_flow': [llc('vm-control-flow', 'Jumps and conditional branches')],
    '08_functions_and_calls': [llc('vm-functions-calls', 'Function calls with a call stack')],
    '09_the_virtual_machine': [llc('vm-stack-machine', 'A stack-based VM interpreter')],
    '10_garbage_collection': [
      llc('vm-gc', 'A mark-and-sweep collector for your VM'),
      llc('gc-basics', 'Basic mark-and-sweep garbage collection'),
    ],
  },
  'debugger-c': {
    '02_starting_under_ptrace': [llc('ptrace-interceptor', 'A system call interceptor with ptrace')],
    '04_breakpoints': [llc('ptrace-debugger', 'A simple debugger with ptrace')],
    '05_symbols_from_elf': [
      llc('list-elf-sections', 'List the sections of an ELF file'),
      llc('parse-symtab', 'Parse the ELF symbol table'),
    ],
  },
  'compiler-c': {
    '02_the_lexer': [
      llc('basic-lexer-implementation', 'A basic lexer'),
      llc('identifier-and-keyword-recognition', 'Identifiers and keywords'),
    ],
    '03_grammar_and_parsing': [
      llc('ast-node-structures', 'AST node structures'),
      llc('recursive-descent-parser', 'A recursive descent parser'),
    ],
    '04_types': [llc('type-checking', 'Type checking')],
    '05_names_and_scopes': [llc('symbol-table-management', 'Symbol table management')],
    '06_pointers_and_arrays': [llc('pointer-arithmetic', 'Pointer arithmetic')],
    '08_generating_expressions': [llc('x86-assembly-generation', 'x86 assembly generation')],
    '09_statements_and_control_flow': [llc('control-flow-code-generation', 'Code generation for control flow')],
    '10_functions_and_calls': [
      llc('function-prologue-epilogue', 'Function prologue and epilogue'),
      llc('stack-frame-layout', 'Stack frame layout'),
    ],
  },
  'tcp-server-rust': {
    '01_from_c_to_rust': [llc('port-c-to-rust', 'Port a C program to Rust')],
    '02_talking_to_the_kernel': [llc('ffi-to-c', 'Call a C library from Rust')],
  },
  'http-server-rust': {
    '01_from_c_to_rust': [llc('port-c-to-rust', 'Port a C program to Rust')],
  },
  'kv-store-rust': {
    '01_from_c_to_rust': [llc('port-c-to-rust', 'Port a C program to Rust')],
    '03_a_hash_table_that_owns_its_chains': [llc('rust-ownership', 'Understanding ownership')],
  },
};

/** Link to a task, tagged so the site's analytics can tell where the visit came from. */
export function practiceUrl(task: PracticeTask, guide: string): string {
  const params = new URLSearchParams({ utm_source: 'implementfromscratch', utm_medium: 'guide', utm_campaign: guide });
  return `${PRACTICE_SITES[task.site].origin}${task.path}?${params}`;
}

export function practiceFor(guide: string, chapter: string): PracticeTask[] {
  return PRACTICE[guide]?.[chapter] ?? [];
}
