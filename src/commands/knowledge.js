import { add } from '../registry.js'

const concepts = {
  stack: 'A stack is a last-in, first-out data structure. The most recently added item is removed first.',
  queue: 'A queue is a first-in, first-out data structure. Items are processed in the order they arrive.',
  linkedlist: 'A linked list stores values in nodes, where each node points to the next. It supports flexible insertion but requires traversal to reach an item.',
  tree: 'A tree is a hierarchical data structure made of nodes and edges, usually with one root. It is useful for folders, syntax, and ordered data.',
  graph: 'A graph models relationships using vertices and edges. It can represent roads, social connections, and dependencies.',
  recursion: 'Recursion is when a function solves a problem by calling itself on a smaller version. A base case must stop the calls.',
  complexity: 'Algorithmic complexity describes how resource use grows with input size. Big O notation gives a useful upper-bound growth description.',
  sorting: 'Sorting arranges values in an order. Learn insertion sort and merge sort first, then compare their time and space trade-offs.',
  searching: 'Linear search checks items one by one. Binary search is faster on sorted data because it repeatedly halves the search range.',
  compiler: 'A compiler translates source code into another representation, often machine code or bytecode, before execution.',
  interpreter: 'An interpreter executes a program through a runtime that reads or processes instructions as the program runs.',
  kernel: 'The operating-system kernel manages core resources such as processes, memory, devices, and system calls.',
  process: 'A process is a running program with its own address space and operating-system resources.',
  thread: 'A thread is an execution path within a process. Threads can share process memory, so coordination matters.',
  memory: 'RAM holds data and instructions currently in use. It is fast working memory and is normally cleared when power is removed.',
  cache: 'A cache stores copies of frequently used data so later access can be faster. Cache invalidation and freshness are important design concerns.',
  virtualmemory: 'Virtual memory gives each process a logical address space and lets the operating system manage physical memory safely.',
  container: 'A container packages an application and its dependencies while sharing the host operating-system kernel.',
  cloud: 'Cloud computing provides on-demand computing resources over a network, often with usage-based pricing and managed services.',
  encryption: 'Encryption transforms readable information into ciphertext using a key. Protect keys carefully; encryption is only as strong as its design and use.',
  hashing: 'A cryptographic hash maps input data to a fixed-size digest. Hashes are useful for integrity checks; passwords need dedicated slow password-hashing algorithms.',
  signature: 'A digital signature lets others verify that data was signed by the holder of a private key and has not been changed.',
  tcp: 'TCP is a connection-oriented transport protocol that provides ordered, reliable byte delivery.',
  udp: 'UDP is a connectionless transport protocol with low overhead. Applications that use it handle any needed reliability themselves.',
  ipaddress: 'An IP address identifies a network interface for communication using the Internet Protocol.',
  subnet: 'A subnet is a logical division of an IP network. Prefix length indicates how many address bits identify the network portion.',
  firewall: 'A firewall applies rules to network traffic. Good rules are narrow, documented, reviewed, and default to denying what is not needed.',
  vpn: 'A virtual private network creates an encrypted tunnel between endpoints. It does not make every online activity anonymous or automatically safe.',
  phishing: 'Phishing is a deceptive attempt to obtain information or trigger an unsafe action. Verify requests through a separate trusted channel.',
  backup: 'A backup is a separate copy of important data. Test restoration and keep at least one copy protected from accidental deletion.',
  mfa: 'Multi-factor authentication combines different kinds of proof, such as something you know and something you have, to make account takeover harder.'
}

for (const [name, description] of Object.entries(concepts)) {
  add('knowledge', name, 'computing concept: ' + name, ({ reply }) => reply(description))
}
add('knowledgemenu', 'knowledgemenu', 'list computing concept commands', ({ reply }) => reply(Object.keys(concepts).map(name => '.' + name).join(' · ')))
