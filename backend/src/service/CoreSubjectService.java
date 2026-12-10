package service;

import model.CoreSubject;
import model.CoreTopic;
import repository.ProgressRepository;

import java.util.*;

public class CoreSubjectService {
    private final ProgressRepository progressRepository;
    private StreakService streakService;
    private final List<CoreSubject> subjects = new ArrayList<>();
    private final Map<String, CoreTopic> topicMap = new HashMap<>();

    public CoreSubjectService(ProgressRepository progressRepository) {
        this.progressRepository = progressRepository;
        initSubjects();
    }

    public void setStreakService(StreakService streakService) {
        this.streakService = streakService;
    }

    private void initSubjects() {
        // 1. DBMS
        CoreSubject dbms = new CoreSubject("dbms", "Database Management Systems", "Relational databases, indexing, transactions, recovery, and complex SQL queries.");
        addTopic(dbms, "dbms_sql", "SQL & Complex Queries", "Master SELECT, WHERE, GROUP BY, HAVING, subqueries, and window functions.", "Interviewers frequently ask to write real-time SQL queries with aggregation and joins.", "GeeksforGeeks SQL Tutorial", "https://www.geeksforgeeks.org/sql-tutorial/");
        addTopic(dbms, "dbms_keys", "Database Keys & ER Model", "Primary key, foreign key, candidate key, alternate key, and entity relationships.", "Essential for schema design and basic technical screening rounds.", "GeeksforGeeks DBMS Keys", "https://www.geeksforgeeks.org/types-of-keys-in-relational-model/");
        addTopic(dbms, "dbms_norm", "Normalization (1NF to BCNF)", "Decomposition techniques to eliminate data redundancy and insertion/deletion anomalies.", "Core theory question in every product company tech round.", "W3Schools Normalization", "https://www.geeksforgeeks.org/normal-forms-in-dbms/");
        addTopic(dbms, "dbms_acid", "Transactions & ACID Properties", "Atomicity, Consistency, Isolation, and Durability guarantees in relational databases.", "Crucial for system design, distributed systems, and backend roles.", "GeeksforGeeks ACID Properties", "https://www.geeksforgeeks.org/acid-properties-in-dbms/");
        addTopic(dbms, "dbms_concurr", "Concurrency Control & Deadlocks", "Locking protocols, 2PL, isolation levels, serializability, and deadlock handling.", "Tested heavily when discussing high-throughput application design.", "TutorialsPoint Concurrency", "https://www.tutorialspoint.com/dbms/dbms_concurrency_control.htm");
        addTopic(dbms, "dbms_indexing", "Indexing & B/B+ Trees", "Clustered vs non-clustered indexing and B/B+ Tree lookup mechanics.", "Frequent query optimization topic during tech interviews.", "GeeksforGeeks Indexing in DBMS", "https://www.geeksforgeeks.org/indexing-in-databases/");
        addTopic(dbms, "dbms_joins", "Joins & Query Execution Plans", "INNER, LEFT, RIGHT, FULL OUTER joins, nested loop joins, and hash joins.", "Practical interview coding and query debugging question in database rounds.", "W3Schools SQL Joins", "https://www.w3schools.com/sql/sql_join.asp");
        addTopic(dbms, "dbms_arch", "Database Architecture & Storage", "Two-tier and three-tier database architectures, storage engines, buffer pools, and tablespaces.", "Evaluates foundational understanding of how relational databases operate under the hood.", "GeeksforGeeks DBMS Architecture", "https://www.geeksforgeeks.org/dbms-architecture-2-tier-3-tier/");
        addTopic(dbms, "dbms_recovery", "Database Recovery Techniques & WAL", "Write-Ahead Logging (WAL), checkpointing, undo/redo logs, and shadow paging.", "Critical topic for backend reliability and high-availability systems interviews.", "GeeksforGeeks Recovery Techniques", "https://www.geeksforgeeks.org/database-recovery-techniques-in-dbms/");
        subjects.add(dbms);

        // 2. Operating Systems
        CoreSubject os = new CoreSubject("os", "Operating Systems", "Process management, CPU scheduling, concurrency, virtual memory, and storage.");
        addTopic(os, "os_proc", "Processes vs Threads", "Process control blocks (PCB), thread states, kernel vs user threads, and context switching.", "Universal top-5 OS interview question in all placement tests.", "GeeksforGeeks Process vs Thread", "https://www.geeksforgeeks.org/difference-between-process-and-thread/");
        addTopic(os, "os_sched", "CPU Scheduling Algorithms", "FCFS, SJF, Round Robin, Priority Scheduling, multi-level queue, and starvation.", "Tested in MCQs, coding interviews, and written screening tests.", "GeeksforGeeks CPU Scheduling", "https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/");
        addTopic(os, "os_sync", "Process Synchronization & Semaphores", "Critical section problem, mutex, counting/binary semaphores, and race conditions.", "Fundamental topic for multi-threaded programming and concurrency questions.", "TutorialsPoint Process Synchronization", "https://www.tutorialspoint.com/operating_system/os_process_synchronization.htm");
        addTopic(os, "os_deadlock", "Deadlocks & Prevention", "Deadlock conditions, Bankers algorithm, prevention, detection, and recovery strategies.", "Extremely common in campus placement written rounds.", "GeeksforGeeks Deadlock", "https://www.geeksforgeeks.org/introduction-of-deadlock-in-operating-system/");
        addTopic(os, "os_mem", "Memory Management & Paging", "Contiguous allocation, paging, page tables, segmentation, and fragmentation.", "Tested rigorously in technical interviews.", "GeeksforGeeks Memory Management", "https://www.geeksforgeeks.org/memory-management-in-operating-system/");
        addTopic(os, "os_virtmem", "Virtual Memory & Page Replacement", "Demand paging, page faults, FIFO, LRU, LFU, and Optimal replacement algorithms.", "High probability interview topic with numerical problems.", "GeeksforGeeks Page Replacement", "https://www.geeksforgeeks.org/page-replacement-algorithms-in-operating-systems/");
        addTopic(os, "os_filesys", "File Systems & Directory Structures", "File allocation methods (contiguous, linked, indexed), inodes, and directory structures.", "Fundamental understanding of persistent storage and OS resource organization.", "GeeksforGeeks File Systems", "https://www.geeksforgeeks.org/file-systems-in-operating-system/");
        addTopic(os, "os_disksched", "Disk Scheduling Algorithms", "FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, and seek time optimization.", "Tested frequently in written placement tests and OS theory MCQs.", "GeeksforGeeks Disk Scheduling", "https://www.geeksforgeeks.org/disk-scheduling-algorithms/");
        addTopic(os, "os_ipc", "System Calls & Inter-Process Communication", "Fork/exec, pipes, shared memory, message queues, signals, and sockets.", "Vital for systems and backend engineering placement profiles.", "GeeksforGeeks IPC", "https://www.geeksforgeeks.org/inter-process-communication-ipc/");
        subjects.add(os);

        // 3. Computer Networks
        CoreSubject cn = new CoreSubject("cn", "Computer Networks", "Network architectures, protocol layers, transport mechanisms, security, and web protocols.");
        addTopic(cn, "cn_osi", "OSI & TCP/IP Models", "7 layers of OSI model, encapsulation, decapsulation, and functional duties of each layer.", "Standard opening question in network rounds.", "GeeksforGeeks OSI Model", "https://www.geeksforgeeks.org/layers-of-osi-model/");
        addTopic(cn, "cn_ip", "IP Addressing, Subnetting & CIDR", "IPv4, IPv6, classes, subnet masks, default gateways, and network prefix calculation.", "Popular in online assessment MCQs and technical screening.", "GeeksforGeeks Subnetting", "https://www.geeksforgeeks.org/introduction-to-subnetting/");
        addTopic(cn, "cn_tcp_udp", "TCP vs UDP & 3-Way Handshake", "Connection-oriented vs connectionless, flow control, congestion window, and TCP termination.", "One of the most frequently asked network questions.", "GeeksforGeeks TCP vs UDP", "https://www.geeksforgeeks.org/differences-between-tcp-and-udp/");
        addTopic(cn, "cn_http", "HTTP/HTTPS, TLS & WebSockets", "HTTP methods, status codes, SSL/TLS asymmetric handshake, and persistent sockets.", "Must-know for full-stack, frontend, and backend interviews.", "MDN HTTP Overview", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview");
        addTopic(cn, "cn_dns", "DNS Architecture & Resolution", "How domain names map to IP addresses, authoritative servers, recursive lookups, and caching.", "Standard question in 'What happens when you type a URL in browser?'", "Cloudflare DNS Guide", "https://www.cloudflare.com/learning/dns/what-is-dns/");
        addTopic(cn, "cn_routing", "Routing Protocols & Algorithms", "Distance Vector, Link State, OSPF, BGP, autonomous systems, and Dijkstra routing.", "Core academic and competitive test topic.", "GeeksforGeeks Routing Algorithms", "https://www.geeksforgeeks.org/routing-algorithms-in-computer-networks/");
        addTopic(cn, "cn_security", "Network Security, Firewalls & Cryptography", "Symmetric vs asymmetric encryption, RSA, public/private keys, firewalls, and NAT.", "Essential for security-conscious software engineering and cloud positions.", "Cloudflare Network Security", "https://www.cloudflare.com/learning/security/what-is-network-security/");
        addTopic(cn, "cn_switching", "Switching, VLANs & MAC Addressing", "Packet switching vs circuit switching, collision domains, broadcast domains, ARP, and switches.", "Foundational network hardware questions asked in core placement tests.", "GeeksforGeeks Switching", "https://www.geeksforgeeks.org/switching-in-computer-networks/");
        subjects.add(cn);

        // 4. Object-Oriented Programming
        CoreSubject oop = new CoreSubject("oop", "Object-Oriented Programming", "Class hierarchies, design paradigms, encapsulation, polymorphism, and SOLID principles.");
        addTopic(oop, "oop_class", "Classes, Objects & Memory Layout", "Instance variables, methods, heap vs stack memory, reference types, and garbage collection.", "Foundation for all object-oriented language discussions.", "GeeksforGeeks OOP Basics", "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/");
        addTopic(oop, "oop_encap", "Encapsulation & Access Modifiers", "Private, protected, public, default access specifiers and data hiding principles.", "First pillar tested in conceptual interviews.", "W3Schools Encapsulation", "https://www.w3schools.com/java/java_encapsulation.asp");
        addTopic(oop, "oop_inherit", "Inheritance & Type Hierarchies", "Single, multiple, multilevel, hierarchical inheritance and diamond problem resolution.", "Asked in language-specific syntax tests (Java, C++, Python).", "GeeksforGeeks Inheritance", "https://www.geeksforgeeks.org/inheritance-in-java/");
        addTopic(oop, "oop_poly", "Polymorphism (Static vs Dynamic)", "Method overloading vs overriding, dynamic method dispatch, and vtables.", "Extremely popular interview topic.", "GeeksforGeeks Polymorphism", "https://www.geeksforgeeks.org/polymorphism-in-java/");
        addTopic(oop, "oop_abstract", "Abstraction & Interfaces", "Abstract classes vs interfaces, default methods, pure virtual functions, and contracts.", "Key distinction examined in software design interviews.", "GeeksforGeeks Abstract Classes", "https://www.geeksforgeeks.org/difference-between-abstract-class-and-interface-in-java/");
        addTopic(oop, "oop_constructors", "Constructors & Lifecycle Methods", "Default, parameterized, copy constructors, constructor chaining, and destructors.", "Standard technical question checking core language lifecycle mechanics.", "GeeksforGeeks Constructors", "https://www.geeksforgeeks.org/constructors-in-java/");
        addTopic(oop, "oop_relationships", "Object Relationships (IS-A vs HAS-A)", "Association, Aggregation, and Composition differences with real-world class modeling.", "Crucial for object-oriented design and low-level system design (LLD) interviews.", "GeeksforGeeks Association Aggregation Composition", "https://www.geeksforgeeks.org/association-composition-aggregation-java/");
        addTopic(oop, "oop_solid", "SOLID Design Principles", "Single Responsibility, Open-Closed, Liskov, Interface Segregation, Dependency Inversion.", "Differentiates good candidates in tier-1 product companies.", "DigitalOcean SOLID Principles", "https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design");
        subjects.add(oop);

        // 5. Data Structures & Algorithms Concepts
        CoreSubject dsa = new CoreSubject("dsa_concept", "Data Structures & Algorithms Concepts", "Theoretical foundations, asymptotic complexities, memory overhead, and algorithm design paradigms.");
        addTopic(dsa, "dsa_asymp", "Asymptotic Analysis & Big-O", "Worst, average, best case, time and space complexity recurrences, Master theorem.", "Essential for analyzing any code during technical interviews.", "GeeksforGeeks Big O Notation", "https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/");
        addTopic(dsa, "dsa_arr_str", "Arrays, Strings & Two-Pointers", "Contiguous allocation, sliding window, prefix sums, and two-pointer techniques.", "Most common coding pattern in preliminary rounds.", "GeeksforGeeks Two Pointers", "https://www.geeksforgeeks.org/two-pointers-technique/");
        addTopic(dsa, "dsa_ll", "Linked Lists & Pointer Logic", "Singly, doubly, circular lists, fast & slow pointers, reverse traversal, and cycle detection.", "Tests pointer manipulation and edge case handling.", "GeeksforGeeks Linked List", "https://www.geeksforgeeks.org/data-structures/linked-list/");
        addTopic(dsa, "dsa_stk_que", "Stacks, Queues & Monotonic Structures", "LIFO, FIFO, circular queue, deque, priority queue, and next greater element.", "Applied in parsing, expression evaluation, and buffer systems.", "GeeksforGeeks Stack & Queue", "https://www.geeksforgeeks.org/stack-data-structure/");
        addTopic(dsa, "dsa_tree", "Binary Trees & BST", "Traversals (In/Pre/Post/Level), height, balance, AVL trees, and Binary Search Trees.", "The standard mid-level coding round favorite.", "GeeksforGeeks Binary Tree", "https://www.geeksforgeeks.org/binary-tree-data-structure/");
        addTopic(dsa, "dsa_graph", "Graph Algorithms (BFS, DFS, Dijkstra)", "Adjacency representation, topological sort, shortest paths, spanning trees (Kruskal/Prim).", "Advanced round favorite in major tech firms.", "GeeksforGeeks Graph Data Structure", "https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/");
        addTopic(dsa, "dsa_hash", "Hashing & Collision Resolution", "Hash functions, separate chaining, open addressing (linear probing, quadratic, double hashing).", "Core data structure powering O(1) lookups in real-world systems.", "GeeksforGeeks Hashing", "https://www.geeksforgeeks.org/hashing-data-structure/");
        addTopic(dsa, "dsa_sort_search", "Sorting & Searching Complexities", "QuickSort, MergeSort, HeapSort, Binary Search variations, and lower bounds.", "Standard interview theoretical and practical comparison question.", "GeeksforGeeks Sorting Algorithms", "https://www.geeksforgeeks.org/sorting-algorithms/");
        addTopic(dsa, "dsa_greedy", "Greedy Algorithms & Proof of Correctness", "Greedy choice property, Activity Selection, Huffman Coding, fractional knapsack.", "Tested heavily in technical rounds and competitive coding tests.", "GeeksforGeeks Greedy Algorithms", "https://www.geeksforgeeks.org/greedy-algorithms/");
        addTopic(dsa, "dsa_dp", "Dynamic Programming Paradigms", "Optimal substructure, overlapping subproblems, memoization vs tabulation, knapsack patterns.", "Crucial for clearing final technical rounds.", "GeeksforGeeks Dynamic Programming", "https://www.geeksforgeeks.org/dynamic-programming/");
        subjects.add(dsa);

        // 6. Computer Organization & Architecture
        CoreSubject coa = new CoreSubject("coa", "Computer Organization & Architecture", "Hardware-software interface, CPU pipelining, memory hierarchies, and caching.");
        addTopic(coa, "coa_inst", "Instruction Formats & Addressing Modes", "Opcode, operands, direct, indirect, immediate, and indexed addressing.", "Standard question in core engineering recruitment tests.", "GeeksforGeeks Addressing Modes", "https://www.geeksforgeeks.org/addressing-modes/");
        addTopic(coa, "coa_pipe", "Pipelining & Hazards", "Instruction execution stages, structural, data, and control hazards, branch prediction.", "High-scoring topic in campus placement tests.", "GeeksforGeeks Pipelining", "https://www.geeksforgeeks.org/pipelining-in-computer-architecture/");
        addTopic(coa, "coa_cache", "Cache Memory & Mapping Techniques", "Direct mapping, associative, set-associative, cache replacement, and hit/miss ratios.", "Frequently tested in system hardware fundamentals.", "GeeksforGeeks Cache Memory", "https://www.geeksforgeeks.org/cache-memory-in-computer-organization/");
        addTopic(coa, "coa_memhier", "Memory Hierarchy & Register Organization", "Registers, SRAM, DRAM, disk storage, access time and latency.", "Broad concept tested in technical aptitude rounds.", "GeeksforGeeks Memory Hierarchy", "https://www.geeksforgeeks.org/memory-hierarchy-design-and-its-characteristics/");
        subjects.add(coa);

        // 7. Software Engineering & System Design
        CoreSubject se = new CoreSubject("se", "Software Engineering & System Design", "SDLC methodologies, software testing paradigms, version control, and system scalability.");
        addTopic(se, "se_sdlc", "SDLC & Agile Methodologies", "Waterfall, Agile, Scrum ceremonies, sprint planning, and user stories.", "Universally asked in behavioral and managerial placement rounds.", "Atlassian Agile Coach", "https://www.atlassian.com/agile");
        addTopic(se, "se_test", "Software Testing & QA", "Unit testing, integration testing, system testing, black-box vs white-box, test-driven dev.", "Critical for QA and Software Engineer in Test (SDET) profiles.", "Guru99 Testing Basics", "https://www.guru99.com/software-testing.html");
        addTopic(se, "se_git", "Git & Version Control Workflows", "Branching, merging, rebasing, pull requests, cherry-pick, and conflict resolution.", "Tested in practical assignment checks and team fitment rounds.", "Atlassian Git Tutorials", "https://www.atlassian.com/git");
        addTopic(se, "se_api", "RESTful API Design & Best Practices", "HTTP verbs, status codes, idempotency, pagination, authentication, and JSON schemas.", "Core practical topic for web development and backend roles.", "FreeCodeCamp REST Guide", "https://www.freecodecamp.org/news/rest-api-design-best-practices/");
        addTopic(se, "se_scalability", "System Design: Scalability & Load Balancing", "Horizontal vs vertical scaling, load balancers (L4 vs L7), reverse proxies, and CDN caching.", "Key differentiator in tier-1 product engineering interviews.", "System Design Primer", "https://github.com/donnemartin/system-design-primer#load-balancer");
        addTopic(se, "se_caching", "System Design: Caching Strategies & Redis", "Cache-aside, write-through, write-behind, cache eviction (LRU), and in-memory caches.", "Universally asked when designing high-concurrency modern applications.", "AWS Caching Overview", "https://aws.amazon.com/caching/");
        subjects.add(se);

        // 8. Programming Fundamentals
        CoreSubject progFund = new CoreSubject("prog_fund", "Programming Fundamentals", "Core programming building blocks: data types, operators, control flow, recursion, and memory scope.");
        addTopic(progFund, "pf_vars", "Data Types, Operators & Bitwise Logic", "Primitive types, signed/unsigned overflow, operator precedence, short-circuiting, and bitwise masks.", "Frequently tested in MCQs and foundational coding assessments.", "GeeksforGeeks Bitwise Operators", "https://www.geeksforgeeks.org/bitwise-operators-in-c-cpp/");
        addTopic(progFund, "pf_ctrl", "Control Flow, Loops & Functions", "Conditionals, switch-case fallthrough, loop invariants, pass-by-value vs pass-by-reference.", "Essential for output prediction and debugging questions in campus rounds.", "GeeksforGeeks Control Statements", "https://www.geeksforgeeks.org/decision-making-c-cpp/");
        addTopic(progFund, "pf_rec", "Recursion & Call Stack Mechanics", "Base cases, stack frames, tail recursion, stack overflow, and recursion trees.", "Direct prerequisite for trees, backtracking, and dynamic programming interviews.", "GeeksforGeeks Recursion", "https://www.geeksforgeeks.org/recursion/");
        addTopic(progFund, "pf_mem", "Scope, Storage Classes & Memory Layout", "Stack vs heap vs static/BSS segments, variable lifetime, dangling references, and static variables.", "Tests deep execution understanding beyond basic syntax.", "GeeksforGeeks Memory Layout", "https://www.geeksforgeeks.org/memory-layout-of-c-program/");
        subjects.add(progFund);

        // 9. Java Programming
        CoreSubject javaSub = new CoreSubject("java", "Java Programming", "JVM internals, collections, exception handling, multithreading, and modern Java features.");
        addTopic(javaSub, "java_jvm", "JVM, JRE, JDK & Garbage Collection", "Classloaders, bytecode verification, heap generations (Young/Old), String pool, and immutability.", "Asked in almost every Java backend placement interview.", "GeeksforGeeks JVM Architecture", "https://www.geeksforgeeks.org/jvm-works-jvm-architecture/");
        addTopic(javaSub, "java_coll", "Java Collections Framework", "ArrayList vs LinkedList, HashMap internal hashing & treeification, HashSet, TreeMap, and Comparable/Comparator.", "Top topic for Java technical interviews and OA MCQs.", "GeeksforGeeks Collections", "https://www.geeksforgeeks.org/collections-in-java-2/");
        addTopic(javaSub, "java_exc", "Exception Handling & Try-With-Resources", "Checked vs unchecked exceptions, Error vs Exception, finally execution order, and AutoCloseable.", "Classic code-output and bug-hunting interview topic.", "GeeksforGeeks Exceptions in Java", "https://www.geeksforgeeks.org/exceptions-in-java/");
        addTopic(javaSub, "java_threads", "Multithreading, Concurrency & Streams", "Thread lifecycle, synchronized, volatile, ExecutorService, ConcurrentHashMap, and Lambda/Streams.", "Essential for scalable backend Java engineering roles.", "GeeksforGeeks Multithreading", "https://www.geeksforgeeks.org/multithreading-in-java/");
        subjects.add(javaSub);

        // 10. C and C++ Programming
        CoreSubject cppSub = new CoreSubject("cpp", "C and C++ Programming", "Low-level memory control, pointers, C++ RAII, STL containers, and runtime polymorphism.");
        addTopic(cppSub, "cpp_ptr", "C Pointers, Arrays & Dynamic Memory", "Pointer arithmetic, void/function pointers, malloc/calloc/realloc/free, and memory leaks.", "Heavily tested in core systems and C/C++ screening tests.", "GeeksforGeeks Pointers", "https://www.geeksforgeeks.org/pointers-in-c-and-c-set-1-introduction-arithmetic-and-array/");
        addTopic(cppSub, "cpp_ref", "C++ References, RAII & Smart Pointers", "Lvalue/rvalue references, unique_ptr, shared_ptr, weak_ptr, Rule of Five, and move semantics.", "Key modern C++ question separating strong candidates.", "cppreference Smart Pointers", "https://en.cppreference.com/w/cpp/memory");
        addTopic(cppSub, "cpp_stl", "C++ STL Containers, Algorithms & Iterators", "vector capacity growth, map vs unordered_map, priority_queue, lower_bound, and iterator invalidation.", "Crucial for fast competitive programming and technical rounds.", "GeeksforGeeks CPP STL", "https://www.geeksforgeeks.org/the-c-standard-template-library-stl/");
        addTopic(cppSub, "cpp_virt", "Virtual Functions, Vtable & Templates", "Runtime dispatch via vptr/vtable, pure virtual destructors, slicing, and function/class templates.", "Standard C++ object model and compile-time polymorphism topic.", "GeeksforGeeks Virtual Functions", "https://www.geeksforgeeks.org/virtual-function-cpp/");
        subjects.add(cppSub);

        // 11. SQL and Database Practical Concepts
        CoreSubject sqlPrac = new CoreSubject("sql_prac", "SQL and Database Practical Concepts", "Hands-on query writing, aggregation, window analytics, constraints, and execution tuning.");
        addTopic(sqlPrac, "sqlp_agg", "Aggregate Functions, GROUP BY & HAVING", "COUNT(*)/COUNT(col), SUM/AVG/MIN/MAX with NULL semantics, grouping sets, and filtering.", "Every SQL practical round includes tricky NULL and grouping questions.", "SQLZoo Group By", "https://www.w3schools.com/sql/sql_groupby.asp");
        addTopic(sqlPrac, "sqlp_sub", "Subqueries, CTEs & Window Functions", "Correlated subqueries, EXISTS vs IN, WITH CTEs, ROW_NUMBER, RANK, DENSE_RANK, and OVER().", "Highest-frequency SQL pattern in product and analytics interviews.", "PostgreSQL Window Functions", "https://www.postgresql.org/docs/current/tutorial-window.html");
        addTopic(sqlPrac, "sqlp_dml", "DML, DDL, Constraints & Views", "PRIMARY/FOREIGN/UNIQUE/CHECK constraints, ON DELETE CASCADE, views, and DELETE vs TRUNCATE vs DROP.", "Foundational practical SQL tested across backend and data roles.", "GeeksforGeeks SQL Constraints", "https://www.geeksforgeeks.org/sql-constraints/");
        addTopic(sqlPrac, "sqlp_opt", "Query Optimization & Practical Joins", "EXPLAIN plans, index selectivity, N+1 queries, self-joins, anti-joins, and UNION vs UNION ALL.", "Real-world engineering assessment topic for production database skills.", "Use The Index, Luke", "https://use-the-index-luke.com/");
        subjects.add(sqlPrac);

        // 12. Web Technologies and Internet Fundamentals
        CoreSubject webTech = new CoreSubject("web_tech", "Web Technologies and Internet Fundamentals", "Browser internals, JavaScript runtime, web security defenses, and modern web APIs.");
        addTopic(webTech, "web_dom", "HTML5, CSS Box Model & Browser DOM", "Semantic HTML, Flexbox/Grid, specificity, event bubbling/capturing, and critical rendering path.", "Core frontend and full-stack technical interview fundamentals.", "MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model");
        addTopic(webTech, "web_js", "JavaScript Closures, Event Loop & Async", "Lexical scope, closures, hoisting, call/microtask queues, Promises, and async/await execution order.", "Most frequently asked JS output-prediction topic in web placements.", "MDN Event Loop", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop");
        addTopic(webTech, "web_auth", "Web Security: CORS, XSS, CSRF & JWT", "Same-origin policy, preflight requests, CSP, HttpOnly cookies, CSRF tokens, and JWT verification.", "Mandatory web security knowledge for full-stack and backend hires.", "OWASP Top 10", "https://owasp.org/www-project-top-ten/");
        addTopic(webTech, "web_rest", "Web Storage, Cookies, GraphQL & WebSockets", "localStorage vs sessionStorage vs cookies, HTTP caching headers (ETag/Cache-Control), and bidirectional APIs.", "Bridges frontend state management with backend protocol design.", "MDN HTTP Caching", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching");
        subjects.add(webTech);

        // 13. Software Development and Engineering Practices
        CoreSubject sdePrac = new CoreSubject("sde_prac", "Software Development and Engineering Practices", "Production engineering craft: clean code, containers, CI/CD, design patterns, and observability.");
        addTopic(sdePrac, "sdep_clean", "Clean Code, Refactoring & Code Reviews", "DRY, KISS, YAGNI, coupling vs cohesion, meaningful naming, and constructive PR reviews.", "Evaluated during take-home project reviews and pair-programming rounds.", "Refactoring Guru", "https://refactoring.guru/refactoring");
        addTopic(sdePrac, "sdep_cicd", "CI/CD Pipelines, Docker & DevOps Basics", "Continuous integration/deployment, container vs VM, Dockerfile layers, and blue-green/canary rollouts.", "Increasingly tested in SDE and cloud/platform campus interviews.", "Docker Overview", "https://docs.docker.com/get-started/overview/");
        addTopic(sdePrac, "sdep_patterns", "Core Design Patterns in Production", "Singleton, Factory Method, Builder, Strategy, Observer, Decorator, and Adapter pattern tradeoffs.", "Standard LLD interview expectation for product-based companies.", "Refactoring Guru Patterns", "https://refactoring.guru/design-patterns");
        addTopic(sdePrac, "sdep_debug", "Observability, Debugging & Root Cause Analysis", "Structured logging, metrics vs traces, health checks, circuit breakers, and postmortem practices.", "Demonstrates production readiness during scenario-based engineering rounds.", "Google SRE Book", "https://sre.google/sre-book/table-of-contents/");
        subjects.add(sdePrac);

        // 14. Problem Solving and Aptitude Concepts
        CoreSubject probApt = new CoreSubject("prob_apt", "Problem Solving and Aptitude Concepts", "Algorithmic thinking, discrete math, bitwise logic, probability, and code dry-run reasoning.");
        addTopic(probApt, "psap_logic", "Algorithmic Logic & Bitwise Puzzles", "XOR properties, parity invariants, pigeonhole principle, two-pointer invariants, and puzzle deductions.", "Sharpened analytical reasoning tested in Quant/tech screening rounds.", "GeeksforGeeks Puzzles", "https://www.geeksforgeeks.org/puzzles/");
        addTopic(probApt, "psap_num", "Number Theory & Modular Arithmetic", "Euclidean GCD, modular exponentiation, Sieve of Eratosthenes, primes, and divisibility properties.", "Bridges quantitative aptitude with coding OA optimization.", "CP-Algorithms Algebra", "https://cp-algorithms.com/");
        addTopic(probApt, "psap_prob", "Combinatorics, Probability & Expected Value", "Permutations with repetition, Bayes theorem, conditional probability, and linearity of expectation.", "Frequently tested in tier-1 OAs and data/quant engineering rounds.", "Brilliant Combinatorics", "https://brilliant.org/wiki/combinatorics/");
        addTopic(probApt, "psap_trace", "Dry-Run Tracing, Edge Cases & Complexity Intuition", "Tracing loop bounds, integer overflow traps, off-by-one invariants, and constraint-to-complexity estimation.", "Determines bug-free coding speed under strict OA time limits.", "GeeksforGeeks Time Complexity", "https://www.geeksforgeeks.org/understanding-time-complexity-simple-examples/");
        subjects.add(probApt);
    }

    private void addTopic(CoreSubject subject, String id, String name, String desc, String why, String refTitle, String refUrl) {
        CoreTopic topic = new CoreTopic(id, subject.getId(), name, desc, why, refTitle, refUrl);
        subject.getTopics().add(topic);
        topicMap.put(id, topic);
    }

    public List<Map<String, Object>> getSubjectsWithProgress(String userId) {
        Set<String> completedTopics = progressRepository.getCompletedCoreTopics(userId);
        List<Map<String, Object>> result = new ArrayList<>();

        for (CoreSubject sub : subjects) {
            Map<String, Object> subMap = new HashMap<>();
            subMap.put("id", sub.getId());
            subMap.put("name", sub.getName());
            subMap.put("description", sub.getDescription());

            List<Map<String, Object>> topicList = new ArrayList<>();
            int completedInSubject = 0;
            for (CoreTopic t : sub.getTopics()) {
                Map<String, Object> tMap = t.toMap();
                boolean isCompleted = completedTopics.contains(t.getId());
                tMap.put("completed", isCompleted);
                if (isCompleted) completedInSubject++;
                topicList.add(tMap);
            }
            subMap.put("topics", topicList);
            subMap.put("totalTopics", sub.getTopics().size());
            subMap.put("completedTopics", completedInSubject);
            subMap.put("progressPercentage", sub.getTopics().isEmpty() ? 0 : Math.round(((double) completedInSubject / sub.getTopics().size()) * 100));
            result.add(subMap);
        }
        return result;
    }

    public void toggleTopic(String userId, String topicId, boolean completed) {
        progressRepository.toggleCoreTopic(userId, topicId, completed);
        if (completed && streakService != null) {
            CoreTopic t = topicMap.get(topicId);
            String title = t != null ? t.getName() : topicId;
            streakService.recordActivity(userId, null, "core_cs", "Studied: " + title, "Core CS Preparation");
        }
    }

    public int getTotalTopicCount() {
        return topicMap.size();
    }

    public int getCompletedTopicCount(String userId) {
        return progressRepository.getCompletedCoreTopics(userId).size();
    }

    public List<CoreSubject> getSubjects() {
        return subjects;
    }

    public CoreSubject getSubjectById(String id) {
        if (id == null) return null;
        for (CoreSubject sub : subjects) {
            if (sub.getId().equalsIgnoreCase(id)) return sub;
        }
        return null;
    }

    public CoreTopic getTopicById(String id) {
        return topicMap.get(id);
    }
}
