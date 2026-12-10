package service;

import model.DSAProblem;

import java.util.*;

/**
 * Single source of truth for the TechPlace Standardized DSA Curriculum.
 * Organized into 32 master categories across 4 progression sections:
 *   1. Programming Fundamentals (1-6)
 *   2. Core DSA and Coding Patterns (7-16)
 *   3. Data Structures (17-25)
 *   4. Algorithms (26-32)
 *
 * Each master category contains extensible SubtopicSpec entries and curated
 * trackable problems so recommendations always reference real, specific algorithms
 * and subtopics with available practice problems.
 */
public class DSACurriculumService {

    public static class CuratedProblem {
        public final String id;
        public final String name;
        public final String category;
        public final String subtopic;
        public final String difficulty;
        public final boolean optional;
        public final String platform;
        public final List<String> aliases;

        public CuratedProblem(String id, String name, String category, String subtopic,
                              String difficulty, boolean optional, String platform, String... aliases) {
            this.id = id;
            this.name = name;
            this.category = category;
            this.subtopic = subtopic != null ? subtopic : "";
            this.difficulty = difficulty;
            this.optional = optional;
            this.platform = platform;
            this.aliases = aliases != null ? Arrays.asList(aliases) : Collections.emptyList();
        }

        public Map<String, Object> toMap(boolean isCompleted, boolean isInProgress, String loggedProblemId) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", id);
            m.put("name", name);
            m.put("category", category);
            m.put("difficulty", difficulty);
            m.put("optional", optional);
            m.put("platform", platform);
            m.put("isCompleted", isCompleted);
            m.put("isInProgress", isInProgress);
            if (loggedProblemId != null) {
                m.put("loggedProblemId", loggedProblemId);
            }
            return m;
        }
    }

    public static class SubtopicSpec {
        public final String id;
        public final int order;
        public final String name;
        public final String category;
        public final boolean optional;
        public final String description;
        public final List<String> keywords = new ArrayList<>();
        public final List<CuratedProblem> problems = new ArrayList<>();

        public SubtopicSpec(String id, int order, String name, String category, boolean optional, String description) {
            this.id = id;
            this.order = order;
            this.name = name;
            this.category = category;
            this.optional = optional;
            this.description = description;
        }

        public SubtopicSpec addKeywords(String... kws) {
            if (kws != null) {
                for (String k : kws) {
                    if (k != null && !k.isBlank()) {
                        keywords.add(k.trim().toLowerCase());
                    }
                }
            }
            return this;
        }
    }

    public static class TopicSpec {
        public final int order;
        public final String category;
        public final String tier; // "Programming Fundamentals" | "Core DSA and Coding Patterns" | "Data Structures" | "Algorithms"
        public final boolean optional;
        public final String description;
        public final List<SubtopicSpec> subtopics = new ArrayList<>();
        public final List<CuratedProblem> problems = new ArrayList<>();

        public TopicSpec(int order, String category, String tier, boolean optional, String description) {
            this.order = order;
            this.category = category;
            this.tier = tier;
            this.optional = optional;
            this.description = description;
        }
    }

    private final List<TopicSpec> topics = new ArrayList<>();
    private final Map<String, TopicSpec> topicByCategory = new LinkedHashMap<>();

    private static final Map<String, String> EXACT_CANONICAL_LOOKUP = new LinkedHashMap<>();

    static {
        List<String> canonicals = List.of(
                // 1. Programming Fundamentals (1-6)
                "Basic Programming",
                "Mathematics",
                "Number and Digit Problems",
                "Pattern Problems",
                "Recursion",
                "Time and Space Complexity",

                // 2. Core DSA and Coding Patterns (7-16)
                "Arrays",
                "Strings",
                "Hashing",
                "Sorting",
                "Searching and Binary Search",
                "Two Pointers",
                "Sliding Window",
                "Prefix Sum",
                "Matrix",
                "Intervals",

                // 3. Data Structures (17-25)
                "Linked Lists",
                "Stack",
                "Queue and Deque",
                "Trees and Binary Trees",
                "Binary Search Trees",
                "Heap and Priority Queue",
                "Trie",
                "Graphs",
                "Union Find (DSU)",

                // 4. Algorithms (26-32)
                "Greedy Algorithms",
                "Backtracking",
                "Dynamic Programming",
                "Bit Manipulation",
                "Advanced Graph Algorithms",
                "Advanced String Algorithms",
                "Advanced Data Structures"
        );
        for (String c : canonicals) {
            EXACT_CANONICAL_LOOKUP.put(c.toLowerCase(), c);
        }
    }

    public DSACurriculumService() {
        initCurriculum();
    }

    private void initCurriculum() {
        // =========================================================================
        // SECTION 1: Programming Fundamentals (1 - 6)
        // =========================================================================
        TopicSpec t1 = addTopic(1, "Basic Programming", "Programming Fundamentals", false,
                "Variables and data types, input/output, operators and expressions, conditionals (if, else, switch), loops (for, while, do-while), nested loops, functions/methods, and basic logic building.");
        SubtopicSpec s1_1 = addSubtopic(t1, "bp_vars_io", "Variables, I/O & Operators", false,
                "Variables, primitive data types, standard input/output, and arithmetic/logical operators.",
                "variable", "data type", "input", "output", "operator", "expression", "swap", "celsius");
        addProb(t1, s1_1, "cur_bp_1", "Sum and Average of Input Numbers", "Easy", false, "HackerRank", "sum of two numbers", "input and output");
        addProb(t1, s1_1, "cur_bp_2", "Swap Two Numbers and Arithmetic Expressions", "Easy", false, "HackerRank", "swap two numbers", "variables and data types");
        addProb(t1, s1_1, "cur_bp_3", "Even or Odd and Bitwise Remainder Check", "Easy", false, "GeeksforGeeks", "even or odd", "operators and expressions");

        SubtopicSpec s1_2 = addSubtopic(t1, "bp_cond", "Conditionals (if, else, switch)", false,
                "Branching logic using if-else ladders, nested conditions, and switch-case blocks.",
                "conditional", "if else", "if-else", "switch", "leap year", "largest of three", "calculator");
        addProb(t1, s1_2, "cur_bp_4", "Largest of Three Numbers & Leap Year Check", "Easy", false, "GeeksforGeeks", "largest of three numbers", "leap year");
        addProb(t1, s1_2, "cur_bp_5", "Simple Calculator Using Switch Statement", "Easy", false, "HackerRank", "switch calculator", "switch statements");
        addProb(t1, s1_2, "cur_bp_6", "Triangle Validity and Grade Classification", "Medium", false, "GeeksforGeeks", "triangle validity", "nested conditions");

        SubtopicSpec s1_3 = addSubtopic(t1, "bp_loops", "Loops & Nested Loops", false,
                "Iterative execution with for, while, do-while, and nested loop pair iteration.",
                "loop", "for loop", "while", "do-while", "nested loop", "multiplication table", "natural numbers");
        addProb(t1, s1_3, "cur_bp_7", "Sum of First N Natural Numbers", "Easy", false, "HackerRank", "natural numbers", "for loops");
        addProb(t1, s1_3, "cur_bp_8", "Multiplication Table and Power Loop", "Easy", false, "GeeksforGeeks", "multiplication table", "while loop");
        addProb(t1, s1_3, "cur_bp_9", "Nested Loop Pair Counter", "Medium", false, "GeeksforGeeks", "nested loops", "pair counter");

        SubtopicSpec s1_4 = addSubtopic(t1, "bp_funcs", "Functions & Basic Logic Building", false,
                "Modular functions, parameters, return values, pass-by-value/reference, and clean problem decomposition.",
                "function", "method", "parameter", "return value", "pass by value", "logic building", "factorial");
        addProb(t1, s1_4, "cur_bp_10", "Factorial and nCr Helper Functions", "Easy", false, "GeeksforGeeks", "factorial function", "functions and methods");
        addProb(t1, s1_4, "cur_bp_11", "Modular Prime and Palindrome Helper Functions", "Easy", false, "HackerRank", "prime helper", "parameters and return values");
        addProb(t1, s1_4, "cur_bp_12", "Pass-by-Value vs Reference Wrapper Simulation", "Medium", false, "GeeksforGeeks", "pass by value", "pass by reference");

        TopicSpec t2 = addTopic(2, "Mathematics", "Programming Fundamentals", false,
                "Number theory essentials: GCD/LCM, modular arithmetic, Sieve of Eratosthenes, and fast exponentiation.");
        SubtopicSpec s2_1 = addSubtopic(t2, "math_gcd", "GCD, LCM & Divisibility", false,
                "Euclidean algorithm for GCD, LCM computation, and divisibility checks.",
                "gcd", "lcm", "hcf", "euclid", "divisibility", "add digits");
        addProb(t2, s2_1, "cur_math_1", "Find Greatest Common Divisor of Array", "Easy", false, "LeetCode", "gcd");
        addProb(t2, s2_1, "cur_math_2", "LCM and GCD of Two Numbers", "Easy", false, "GeeksforGeeks", "lcm");
        addProb(t2, s2_1, "cur_math_3", "Add Digits", "Easy", false, "LeetCode");

        SubtopicSpec s2_2 = addSubtopic(t2, "math_prime", "Primes & Sieve of Eratosthenes", false,
                "Primality testing in O(sqrt(N)) and generating primes via the Sieve of Eratosthenes.",
                "prime", "sieve", "eratosthenes", "factor");
        addProb(t2, s2_2, "cur_math_4", "Count Primes (Sieve of Eratosthenes)", "Medium", false, "LeetCode", "count primes", "sieve of eratosthenes");
        addProb(t2, s2_2, "cur_math_5", "Prime Factorization Check", "Easy", false, "GeeksforGeeks", "prime number");

        SubtopicSpec s2_3 = addSubtopic(t2, "math_mod", "Modular Arithmetic & Fast Power", false,
                "Binary exponentiation, modular multiplication, and trailing zero factorization.",
                "pow", "power", "modulo", "modular", "trailing zero");
        addProb(t2, s2_3, "cur_math_6", "Pow(x, n)", "Medium", false, "LeetCode", "binary exponentiation");
        addProb(t2, s2_3, "cur_math_7", "Factorial Trailing Zeroes", "Medium", false, "LeetCode", "trailing zeroes");

        TopicSpec t3 = addTopic(3, "Number and Digit Problems", "Programming Fundamentals", false,
                "Digit manipulation, number reversal, palindromes, Armstrong numbers, and base representations.");
        SubtopicSpec s3_1 = addSubtopic(t3, "num_digits", "Digit Extraction & Sum/Product", false,
                "Iterating digits with % 10 and / 10 to compute sums, products, and divisibility.",
                "digit", "product and sum", "base k", "count digits");
        addProb(t3, s3_1, "cur_num_1", "Subtract the Product and Sum of Digits of an Integer", "Easy", false, "LeetCode");
        addProb(t3, s3_1, "cur_num_2", "Count the Digits That Divide a Number", "Easy", false, "LeetCode");
        addProb(t3, s3_1, "cur_num_3", "Sum of Digits in Base K", "Easy", false, "LeetCode");

        SubtopicSpec s3_2 = addSubtopic(t3, "num_rev", "Number Reversal & Palindromes", false,
                "Safe integer reversal, numeric palindromes, and Armstrong number validation.",
                "reverse integer", "palindrome number", "armstrong", "happy number");
        addProb(t3, s3_2, "cur_num_4", "Palindrome Number", "Easy", false, "LeetCode");
        addProb(t3, s3_2, "cur_num_5", "Reverse Integer", "Medium", false, "LeetCode");
        addProb(t3, s3_2, "cur_num_6", "Happy Number", "Easy", false, "LeetCode");

        TopicSpec t4 = addTopic(4, "Pattern Problems", "Programming Fundamentals", false,
                "Grid-based row/column star patterns, numeric pyramids, symmetric diamonds, and Pascal's triangle.");
        SubtopicSpec s4_1 = addSubtopic(t4, "pat_star", "Star & Numeric Pyramids", false,
                "Nested loop indexing for right triangles, inverted pyramids, and Floyd's triangle.",
                "star", "pyramid", "floyd", "triangle", "diamond", "butterfly");
        addProb(t4, s4_1, "cur_pat_1", "Right-Angled & Pyramid Star Pattern", "Easy", false, "GeeksforGeeks", "star pattern", "pyramid pattern");
        addProb(t4, s4_1, "cur_pat_2", "Floyd's Triangle and Number Pyramid", "Easy", false, "GeeksforGeeks", "floyd triangle", "number pattern");
        addProb(t4, s4_1, "cur_pat_3", "Diamond & Butterfly Symmetric Pattern", "Medium", false, "HackerRank", "diamond pattern", "butterfly pattern");

        SubtopicSpec s4_2 = addSubtopic(t4, "pat_pascal", "Pascal & Structured Patterns", false,
                "Row-by-row combinatoric and matrix pattern construction.",
                "pascal", "pattern");
        addProb(t4, s4_2, "cur_pat_4", "Pascal's Triangle", "Easy", false, "LeetCode", "pascals triangle");
        addProb(t4, s4_2, "cur_pat_5", "Pascal's Triangle II", "Easy", false, "LeetCode");

        TopicSpec t5 = addTopic(5, "Recursion", "Programming Fundamentals", false,
                "Base cases, recursive call stacks, linear recurrence, and divide-and-conquer thinking.");
        SubtopicSpec s5_1 = addSubtopic(t5, "rec_linear", "Linear & Mathematical Recursion", false,
                "Single-branch recursion for sequences, powers, and in-place reversal.",
                "fibonacci", "power of three", "reverse string", "linear recursion");
        addProb(t5, s5_1, "cur_rec_1", "Fibonacci Number", "Easy", false, "LeetCode");
        addProb(t5, s5_1, "cur_rec_2", "Power of Three", "Easy", false, "LeetCode");
        addProb(t5, s5_1, "cur_rec_3", "Reverse String Recursively", "Easy", false, "LeetCode", "reverse string");

        SubtopicSpec s5_2 = addSubtopic(t5, "rec_branch", "Recursive Decomposition", false,
                "Multi-branch recursion, Tower of Hanoi, and nested expression decoding.",
                "tower of hanoi", "decode string", "k-th symbol", "recursion");
        addProb(t5, s5_2, "cur_rec_4", "Tower of Hanoi", "Medium", false, "GeeksforGeeks");
        addProb(t5, s5_2, "cur_rec_5", "K-th Symbol in Grammar", "Medium", false, "LeetCode");
        addProb(t5, s5_2, "cur_rec_6", "Decode String", "Medium", false, "LeetCode");

        TopicSpec t6 = addTopic(6, "Time and Space Complexity", "Programming Fundamentals", false,
                "Asymptotic Big-O notation, dependent loop analysis, divide-and-conquer recurrences, and auxiliary space optimization.");
        SubtopicSpec s6_1 = addSubtopic(t6, "tsc_asymp", "Loop & Recurrence Analysis", false,
                "Evaluating polynomial, logarithmic, and N log N time bounds.",
                "big-o", "time complexity", "recurrence", "log n", "halving");
        addProb(t6, s6_1, "cur_tsc_1", "Analyze Dependent Nested Loops", "Easy", false, "GeeksforGeeks", "nested loop complexity");
        addProb(t6, s6_1, "cur_tsc_2", "Binary Halving and Log-N Bound Verification", "Easy", false, "GeeksforGeeks", "log n complexity");
        addProb(t6, s6_1, "cur_tsc_3", "Recurrence Tree Analysis for Merge Sort", "Medium", false, "GeeksforGeeks", "recurrence tree");

        SubtopicSpec s6_2 = addSubtopic(t6, "tsc_tradeoff", "Space-Time Tradeoffs", false,
                "Balancing extra auxiliary memory against quadratic brute-force scans.",
                "space complexity", "in-place", "o(1) space", "tradeoff");
        addProb(t6, s6_2, "cur_tsc_4", "Duplicate Check: Brute Force vs Hash Set", "Easy", false, "GeeksforGeeks", "space time tradeoff");
        addProb(t6, s6_2, "cur_tsc_5", "In-Place Array Rotation (Reversal Algorithm)", "Medium", false, "LeetCode", "rotate array", "in-place rotation");

        // =========================================================================
        // SECTION 2: Core DSA and Coding Patterns (7 - 16)
        // =========================================================================
        TopicSpec t7 = addTopic(7, "Arrays", "Core DSA and Coding Patterns", false,
                "Array traversal, Kadane's subarray maximization, Dutch National Flag partitioning, and difference arrays.");
        SubtopicSpec s7_1 = addSubtopic(t7, "arr_basics", "Array Traversal & Prefix/Suffix Basics", false,
                "Core array scans, single-pass profit tracking, and zero compaction.",
                "two sum", "sell stock", "move zeroes", "except self");
        addProb(t7, s7_1, "cur_arr_1", "Two Sum", "Easy", false, "LeetCode");
        addProb(t7, s7_1, "cur_arr_2", "Best Time to Buy and Sell Stock", "Easy", false, "LeetCode");
        addProb(t7, s7_1, "cur_arr_3", "Move Zeroes", "Easy", false, "LeetCode");
        addProb(t7, s7_1, "cur_arr_4", "Product of Array Except Self", "Medium", false, "LeetCode");

        SubtopicSpec s7_2 = addSubtopic(t7, "arr_kadane", "Kadane's Algorithm", false,
                "Dynamic linear scan for maximum contiguous subarray sums and circular extensions.",
                "kadane", "maximum subarray", "maximum sum circular", "maximum product subarray");
        addProb(t7, s7_2, "cur_arr_5", "Maximum Subarray (Kadane's Algorithm)", "Medium", false, "LeetCode", "maximum subarray", "kadane");
        addProb(t7, s7_2, "cur_arr_6", "Maximum Sum Circular Subarray", "Medium", false, "LeetCode");
        addProb(t7, s7_2, "cur_arr_7", "Maximum Product Subarray", "Medium", false, "LeetCode");

        SubtopicSpec s7_3 = addSubtopic(t7, "arr_dnf", "Dutch National Flag", false,
                "In-place three-way partitioning in a single O(N) pass with O(1) space.",
                "dutch national flag", "sort colors", "three-way partition", "3-way");
        addProb(t7, s7_3, "cur_arr_8", "Sort Colors (Dutch National Flag)", "Medium", false, "LeetCode", "sort colors", "dutch national flag");
        addProb(t7, s7_3, "cur_arr_9", "Three-Way Array Partitioning", "Medium", false, "GeeksforGeeks", "three way partitioning");

        SubtopicSpec s7_4 = addSubtopic(t7, "arr_diff", "Difference Arrays", false,
                "O(1) range increment updates followed by a single prefix-sum reconstruction pass.",
                "difference array", "range addition", "flight bookings", "car pooling");
        addProb(t7, s7_4, "cur_arr_10", "Range Addition (Difference Array)", "Medium", false, "LeetCode", "range addition", "difference array");
        addProb(t7, s7_4, "cur_arr_11", "Corporate Flight Bookings", "Medium", false, "LeetCode");
        addProb(t7, s7_4, "cur_arr_12", "Car Pooling", "Medium", false, "LeetCode");

        TopicSpec t8 = addTopic(8, "Strings", "Core DSA and Coding Patterns", false,
                "String traversal, palindrome checks, character frequencies, anagrams, and parsing.");
        SubtopicSpec s8_1 = addSubtopic(t8, "str_parse", "String Traversal & Parsing", false,
                "Two-ended validation, prefix comparisons, and token reversal.",
                "palindrome", "common prefix", "reverse words", "roman");
        addProb(t8, s8_1, "cur_str_1", "Valid Palindrome", "Easy", false, "LeetCode");
        addProb(t8, s8_1, "cur_str_2", "Longest Common Prefix", "Easy", false, "LeetCode");
        addProb(t8, s8_1, "cur_str_3", "Reverse Words in a String", "Medium", false, "LeetCode");

        SubtopicSpec s8_2 = addSubtopic(t8, "str_freq", "Character Frequency & Anagrams", false,
                "26-letter frequency arrays, anagram signatures, and character compression.",
                "anagram", "compression", "longest palindrome", "roman to integer");
        addProb(t8, s8_2, "cur_str_4", "Valid Anagram", "Easy", false, "LeetCode");
        addProb(t8, s8_2, "cur_str_5", "Group Anagrams", "Medium", false, "LeetCode");
        addProb(t8, s8_2, "cur_str_6", "String Compression", "Medium", false, "LeetCode");

        TopicSpec t9 = addTopic(9, "Hashing", "Core DSA and Coding Patterns", false,
                "HashMap/HashSet lookups, O(1) frequency tracking, and sequence continuity detection.");
        SubtopicSpec s9_1 = addSubtopic(t9, "hash_set", "Hash Set & Sequence Lookup", false,
                "Constant-time membership queries for duplicates, intersections, and consecutive streaks.",
                "contains duplicate", "consecutive sequence", "intersection");
        addProb(t9, s9_1, "cur_hash_1", "Contains Duplicate", "Easy", false, "LeetCode");
        addProb(t9, s9_1, "cur_hash_2", "Intersection of Two Arrays", "Easy", false, "LeetCode");
        addProb(t9, s9_1, "cur_hash_3", "Longest Consecutive Sequence", "Medium", false, "LeetCode");

        SubtopicSpec s9_2 = addSubtopic(t9, "hash_freq", "Frequency Maps & Prefix Hashing", false,
                "Count maps, top-K bucket frequencies, and isomorphism mappings.",
                "top k frequent", "first unique", "isomorphic", "subarray sum equals k");
        addProb(t9, s9_2, "cur_hash_4", "First Unique Character in a String", "Easy", false, "LeetCode");
        addProb(t9, s9_2, "cur_hash_5", "Top K Frequent Elements", "Medium", false, "LeetCode");
        addProb(t9, s9_2, "cur_hash_6", "Subarray Sum Equals K", "Medium", false, "LeetCode");

        TopicSpec t10 = addTopic(10, "Sorting", "Core DSA and Coding Patterns", false,
                "Merge Sort, Quick Sort, custom comparators, Quickselect partitioning, and order statistics.");
        SubtopicSpec s10_1 = addSubtopic(t10, "sort_comp", "Comparison Sorts & Custom Comparators", false,
                "Stable divide-and-conquer sorting and custom comparator ordering.",
                "sort an array", "merge sort", "largest number", "squares of a sorted");
        addProb(t10, s10_1, "cur_sort_1", "Squares of a Sorted Array", "Easy", false, "LeetCode");
        addProb(t10, s10_1, "cur_sort_2", "Sort an Array (Merge Sort)", "Medium", false, "LeetCode", "sort an array");
        addProb(t10, s10_1, "cur_sort_3", "Largest Number", "Medium", false, "LeetCode");

        SubtopicSpec s10_2 = addSubtopic(t10, "sort_qsel", "Quickselect", false,
                "Hoare/Lomuto partitioning to locate the Kth element in O(N) expected time.",
                "quickselect", "kth largest", "k closest");
        addProb(t10, s10_2, "cur_sort_4", "Kth Largest Element in an Array (Quickselect)", "Medium", false, "LeetCode", "kth largest element in an array", "quickselect");
        addProb(t10, s10_2, "cur_sort_5", "K Closest Points to Origin", "Medium", false, "LeetCode");

        SubtopicSpec s10_3 = addSubtopic(t10, "sort_order", "Order Statistics", false,
                "Median finding, inversion counting, and rank-based positional selection.",
                "order statistic", "wiggle sort", "median of two sorted", "inversion");
        addProb(t10, s10_3, "cur_sort_6", "Wiggle Sort II", "Medium", false, "LeetCode");
        addProb(t10, s10_3, "cur_sort_7", "Median of Two Sorted Arrays", "Hard", true, "LeetCode");

        TopicSpec t11 = addTopic(11, "Searching and Binary Search", "Core DSA and Coding Patterns", false,
                "Classic binary search bounds, search in rotated sorted arrays, and monotonic predicate binary search on answer.");
        SubtopicSpec s11_1 = addSubtopic(t11, "bs_std", "Standard Binary Search & Bounds", false,
                "Lower/upper bound indexing and sorted boundary search.",
                "binary search", "insert position", "first and last position", "upper bound", "lower bound");
        addProb(t11, s11_1, "cur_bs_1", "Binary Search", "Easy", false, "LeetCode");
        addProb(t11, s11_1, "cur_bs_2", "Search Insert Position", "Easy", false, "LeetCode");
        addProb(t11, s11_1, "cur_bs_3", "Find First and Last Position of Element in Sorted Array", "Medium", false, "LeetCode");

        SubtopicSpec s11_2 = addSubtopic(t11, "bs_rot", "Search in Rotated Sorted Array", false,
                "Identifying the sorted half in pivoted sorted arrays.",
                "rotated", "pivot", "find minimum in rotated");
        addProb(t11, s11_2, "cur_bs_4", "Search in Rotated Sorted Array", "Medium", false, "LeetCode");
        addProb(t11, s11_2, "cur_bs_5", "Find Minimum in Rotated Sorted Array", "Medium", false, "LeetCode");

        SubtopicSpec s11_3 = addSubtopic(t11, "bs_ans", "Binary Search on Answer", false,
                "Minimizing maximum capacities or rates over a monotonic feasibility predicate.",
                "binary search on answer", "koko", "ship packages", "split array", "aggressive cows");
        addProb(t11, s11_3, "cur_bs_6", "Koko Eating Bananas", "Medium", false, "LeetCode");
        addProb(t11, s11_3, "cur_bs_7", "Capacity To Ship Packages Within D Days", "Medium", false, "LeetCode");
        addProb(t11, s11_3, "cur_bs_8", "Split Array Largest Sum", "Hard", true, "LeetCode");

        TopicSpec t12 = addTopic(12, "Two Pointers", "Core DSA and Coding Patterns", false,
                "Opposite-end pointers, sorted 2Sum/3Sum reduction, and in-place compaction.");
        SubtopicSpec s12_1 = addSubtopic(t12, "tp_conv", "Converging Opposite Pointers", false,
                "Shrinking [left, right] search boundaries based on monotonic area or sum.",
                "two sum ii", "container with most water", "trapping rain water", "opposite pointer");
        addProb(t12, s12_1, "cur_tp_1", "Two Sum II - Input Array Is Sorted", "Medium", false, "LeetCode");
        addProb(t12, s12_1, "cur_tp_2", "Container With Most Water", "Medium", false, "LeetCode");
        addProb(t12, s12_1, "cur_tp_3", "Trapping Rain Water", "Hard", true, "LeetCode");

        SubtopicSpec s12_2 = addSubtopic(t12, "tp_read", "Sorted Deduplication & Triplets", false,
                "Fast/slow overwrite pointers and fixing one index for k-sum reduction.",
                "3sum", "remove duplicates", "triplet");
        addProb(t12, s12_2, "cur_tp_4", "Remove Duplicates from Sorted Array", "Easy", false, "LeetCode");
        addProb(t12, s12_2, "cur_tp_5", "3Sum", "Medium", false, "LeetCode");

        TopicSpec t13 = addTopic(13, "Sliding Window", "Core DSA and Coding Patterns", false,
                "Fixed-length and variable-length contiguous subarray and substring window maintenance.");
        SubtopicSpec s13_1 = addSubtopic(t13, "sw_fixed", "Fixed-Size Sliding Window", false,
                "Constant-width K windows for rolling averages and anagram permutations.",
                "maximum average", "find all anagrams", "permutation in string", "fixed window");
        addProb(t13, s13_1, "cur_sw_1", "Maximum Average Subarray I", "Easy", false, "LeetCode");
        addProb(t13, s13_1, "cur_sw_2", "Find All Anagrams in a String", "Medium", false, "LeetCode");
        addProb(t13, s13_1, "cur_sw_3", "Permutation in String", "Medium", false, "LeetCode");

        SubtopicSpec s13_2 = addSubtopic(t13, "sw_var", "Variable-Size Sliding Window", false,
                "Dynamic right-expansion and constraint-driven left contraction.",
                "without repeating", "character replacement", "minimum window", "variable window");
        addProb(t13, s13_2, "cur_sw_4", "Longest Substring Without Repeating Characters", "Medium", false, "LeetCode");
        addProb(t13, s13_2, "cur_sw_5", "Longest Repeating Character Replacement", "Medium", false, "LeetCode");
        addProb(t13, s13_2, "cur_sw_6", "Minimum Window Substring", "Hard", true, "LeetCode");

        TopicSpec t14 = addTopic(14, "Prefix Sum", "Core DSA and Coding Patterns", false,
                "Precomputing 1D/2D cumulative sums and modulo prefix counts for O(1) range queries.");
        SubtopicSpec s14_1 = addSubtopic(t14, "ps_1d", "1D Prefix & Equilibrium Sums", false,
                "Cumulative arrays for fast range queries and pivot equilibrium.",
                "range sum query - immutable", "pivot index", "continuous subarray");
        addProb(t14, s14_1, "cur_ps_1", "Range Sum Query - Immutable", "Easy", false, "LeetCode");
        addProb(t14, s14_1, "cur_ps_2", "Find Pivot Index", "Easy", false, "LeetCode");
        addProb(t14, s14_1, "cur_ps_3", "Continuous Subarray Sum", "Medium", false, "LeetCode");

        SubtopicSpec s14_2 = addSubtopic(t14, "ps_2d", "2D Prefix & Modulo Subarrays", false,
                "Inclusion-exclusion rectangle sums and modular remainder hashing.",
                "2d", "divisible by k", "prefix xor");
        addProb(t14, s14_2, "cur_ps_4", "Range Sum Query 2D - Immutable", "Medium", false, "LeetCode");
        addProb(t14, s14_2, "cur_ps_5", "Subarray Sums Divisible by K", "Medium", false, "LeetCode");

        TopicSpec t15 = addTopic(15, "Matrix", "Core DSA and Coding Patterns", false,
                "2D array simulations, spiral traversal, in-place rotation, and staircase searching.");
        SubtopicSpec s15_1 = addSubtopic(t15, "mat_trav", "Spiral & Boundary Traversal", false,
                "Coordinate bounds, transpose indexing, and subgrid validation.",
                "spiral", "transpose", "sudoku");
        addProb(t15, s15_1, "cur_mat_1", "Transpose Matrix", "Easy", false, "LeetCode");
        addProb(t15, s15_1, "cur_mat_2", "Spiral Matrix", "Medium", false, "LeetCode");
        addProb(t15, s15_1, "cur_mat_3", "Valid Sudoku", "Medium", false, "LeetCode");

        SubtopicSpec s15_2 = addSubtopic(t15, "mat_inplace", "In-Place Matrix Transforms & Search", false,
                "Layer-by-layer or transpose+reverse transforms and sorted matrix search.",
                "rotate image", "set matrix zeroes", "search a 2d matrix");
        addProb(t15, s15_2, "cur_mat_4", "Rotate Image", "Medium", false, "LeetCode");
        addProb(t15, s15_2, "cur_mat_5", "Set Matrix Zeroes", "Medium", false, "LeetCode");
        addProb(t15, s15_2, "cur_mat_6", "Search a 2D Matrix", "Medium", false, "LeetCode");

        TopicSpec t16 = addTopic(16, "Intervals", "Core DSA and Coding Patterns", false,
                "Interval merging, point insertion, greedy non-overlapping selection, and sweep-line overlap counts.");
        SubtopicSpec s16_1 = addSubtopic(t16, "int_merge", "Merge & Insert Intervals", false,
                "Sorting intervals by start time and consolidating overlapping spans.",
                "merge intervals", "insert interval");
        addProb(t16, s16_1, "cur_int_1", "Merge Intervals", "Medium", false, "LeetCode");
        addProb(t16, s16_1, "cur_int_2", "Insert Interval", "Medium", false, "LeetCode");

        SubtopicSpec s16_2 = addSubtopic(t16, "int_sched", "Interval Scheduling & Overlap Sweeps", false,
                "Sorting by end time to minimize removals or track active concurrency.",
                "non-overlapping", "meeting rooms", "arrows to burst");
        addProb(t16, s16_2, "cur_int_3", "Non-overlapping Intervals", "Medium", false, "LeetCode");
        addProb(t16, s16_2, "cur_int_4", "Meeting Rooms II", "Medium", false, "LeetCode");
        addProb(t16, s16_2, "cur_int_5", "Minimum Number of Arrows to Burst Balloons", "Medium", false, "LeetCode");

        // =========================================================================
        // SECTION 3: Data Structures (17 - 25)
        // =========================================================================
        TopicSpec t17 = addTopic(17, "Linked Lists", "Data Structures", false,
                "Pointer manipulation, iterative reversal, Floyd's cycle detection, merging, and LRU cache design.");
        SubtopicSpec s17_1 = addSubtopic(t17, "ll_rev", "Reversal & Merge Operations", false,
                "In-place pointer rewiring and sorted list merging.",
                "reverse linked list", "merge two sorted", "reorder list");
        addProb(t17, s17_1, "cur_ll_1", "Reverse Linked List", "Easy", false, "LeetCode");
        addProb(t17, s17_1, "cur_ll_2", "Merge Two Sorted Lists", "Easy", false, "LeetCode");
        addProb(t17, s17_1, "cur_ll_3", "Reorder List", "Medium", false, "LeetCode");

        SubtopicSpec s17_2 = addSubtopic(t17, "ll_cycle", "Cycle Detection & Fast-Slow Pointers", false,
                "Tortoise-and-hare cycle finding and k-gap two-pointer removal.",
                "cycle", "nth node", "duplicate number");
        addProb(t17, s17_2, "cur_ll_4", "Linked List Cycle", "Easy", false, "LeetCode");
        addProb(t17, s17_2, "cur_ll_5", "Remove Nth Node From End of List", "Medium", false, "LeetCode");
        addProb(t17, s17_2, "cur_ll_6", "Find the Duplicate Number", "Medium", false, "LeetCode");

        SubtopicSpec s17_3 = addSubtopic(t17, "ll_design", "Deep Copy & LRU Cache Design", false,
                "Doubly-linked lists paired with hash maps for O(1) cache eviction.",
                "lru cache", "random pointer");
        addProb(t17, s17_3, "cur_ll_7", "Copy List with Random Pointer", "Medium", false, "LeetCode");
        addProb(t17, s17_3, "cur_ll_8", "LRU Cache", "Medium", false, "LeetCode");

        TopicSpec t18 = addTopic(18, "Stack", "Data Structures", false,
                "LIFO validation, expression evaluation, monotonic stack histograms, and next greater/smaller elements.");
        SubtopicSpec s18_1 = addSubtopic(t18, "stk_basic", "Valid Parentheses & Expression Parsing", false,
                "Matching delimiters, postfix evaluation, and O(1) min-tracking stacks.",
                "parentheses", "reverse polish", "min stack");
        addProb(t18, s18_1, "cur_stk_1", "Valid Parentheses", "Easy", false, "LeetCode");
        addProb(t18, s18_1, "cur_stk_2", "Min Stack", "Medium", false, "LeetCode");
        addProb(t18, s18_1, "cur_stk_3", "Evaluate Reverse Polish Notation", "Medium", false, "LeetCode");

        SubtopicSpec s18_2 = addSubtopic(t18, "stk_mono", "Monotonic Stack", false,
                "Maintaining strictly increasing/decreasing index stacks for span & area problems.",
                "monotonic stack", "daily temperatures", "histogram", "stock span");
        addProb(t18, s18_2, "cur_stk_4", "Daily Temperatures", "Medium", false, "LeetCode", "monotonic stack");
        addProb(t18, s18_2, "cur_stk_5", "Largest Rectangle in Histogram", "Hard", true, "LeetCode");

        SubtopicSpec s18_3 = addSubtopic(t18, "stk_nge", "Next Greater Element", false,
                "Finding the nearest larger value to the right across linear or circular arrays.",
                "next greater");
        addProb(t18, s18_3, "cur_stk_6", "Next Greater Element I", "Easy", false, "LeetCode");
        addProb(t18, s18_3, "cur_stk_7", "Next Greater Element II", "Medium", false, "LeetCode");

        SubtopicSpec s18_4 = addSubtopic(t18, "stk_nse", "Next Smaller Element", false,
                "Monotonic increasing stack pattern for finding nearest smaller boundary elements.",
                "next smaller", "final prices");
        addProb(t18, s18_4, "cur_stk_8", "Final Prices With a Special Discount in a Shop", "Easy", false, "LeetCode", "next smaller");
        addProb(t18, s18_4, "cur_stk_9", "Next Smaller Element", "Medium", false, "GeeksforGeeks");

        TopicSpec t19 = addTopic(19, "Queue and Deque", "Data Structures", false,
                "FIFO queues, ring-buffer circular queues, and sliding deque monotonic queues.");
        SubtopicSpec s19_1 = addSubtopic(t19, "que_fifo", "Queue Fundamentals & Simulation", false,
                "Two-stack queues and timestamp/ticket FIFO simulations.",
                "queue using stacks", "recent calls", "buy tickets");
        addProb(t19, s19_1, "cur_que_1", "Implement Queue using Stacks", "Easy", false, "LeetCode");
        addProb(t19, s19_1, "cur_que_2", "Number of Recent Calls", "Easy", false, "LeetCode");
        addProb(t19, s19_1, "cur_que_3", "Time Needed to Buy Tickets", "Easy", false, "LeetCode");

        SubtopicSpec s19_2 = addSubtopic(t19, "que_circ", "Circular Queue", false,
                "Fixed-capacity modulo ring buffers without wasted slots.",
                "circular queue", "circular deque");
        addProb(t19, s19_2, "cur_que_4", "Design Circular Queue", "Medium", false, "LeetCode");
        addProb(t19, s19_2, "cur_que_5", "Design Circular Deque", "Medium", false, "LeetCode");

        SubtopicSpec s19_3 = addSubtopic(t19, "que_mono", "Monotonic Queue", false,
                "Double-ended queue preserving monotonic candidates for O(N) sliding extrema.",
                "monotonic queue", "sliding window maximum", "jump game vi", "shortest subarray with sum at least k");
        addProb(t19, s19_3, "cur_que_6", "Jump Game VI", "Medium", false, "LeetCode", "monotonic queue");
        addProb(t19, s19_3, "cur_que_7", "Sliding Window Maximum", "Hard", true, "LeetCode", "monotonic queue");
        addProb(t19, s19_3, "cur_que_8", "Shortest Subarray with Sum at Least K", "Hard", true, "LeetCode");

        TopicSpec t20 = addTopic(20, "Trees and Binary Trees", "Data Structures", false,
                "Tree traversals, tree diameter, lowest common ancestor, binary tree views, and serialization.");
        SubtopicSpec s20_1 = addSubtopic(t20, "tree_trav", "Tree Traversals", false,
                "Preorder, Inorder, Postorder DFS and BFS level-order traversals.",
                "traversal", "inorder", "preorder", "postorder", "level order", "invert binary tree");
        addProb(t20, s20_1, "cur_tree_1", "Binary Tree Inorder Traversal", "Easy", false, "LeetCode");
        addProb(t20, s20_1, "cur_tree_2", "Invert Binary Tree", "Easy", false, "LeetCode");
        addProb(t20, s20_1, "cur_tree_3", "Binary Tree Level Order Traversal", "Medium", false, "LeetCode");

        SubtopicSpec s20_2 = addSubtopic(t20, "tree_diam", "Tree Diameter", false,
                "Bottom-up height aggregation for longest node-to-node paths and balance checks.",
                "diameter", "maximum depth", "balanced binary tree");
        addProb(t20, s20_2, "cur_tree_4", "Maximum Depth of Binary Tree", "Easy", false, "LeetCode");
        addProb(t20, s20_2, "cur_tree_5", "Diameter of Binary Tree", "Easy", false, "LeetCode");
        addProb(t20, s20_2, "cur_tree_6", "Balanced Binary Tree", "Easy", false, "LeetCode");

        SubtopicSpec s20_3 = addSubtopic(t20, "tree_lca", "Lowest Common Ancestor", false,
                "Postorder ancestor merging and path-sum backtracking in binary trees.",
                "lowest common ancestor", "lca", "maximum path sum");
        addProb(t20, s20_3, "cur_tree_7", "Lowest Common Ancestor of a Binary Tree", "Medium", false, "LeetCode", "lca");
        addProb(t20, s20_3, "cur_tree_8", "Binary Tree Maximum Path Sum", "Hard", true, "LeetCode");

        SubtopicSpec s20_4 = addSubtopic(t20, "tree_views", "Binary Tree Views", false,
                "Left, Right, Top, and Bottom projections using level order and vertical columns.",
                "side view", "top view", "bottom view", "vertical order", "tree view");
        addProb(t20, s20_4, "cur_tree_9", "Binary Tree Right Side View", "Medium", false, "LeetCode", "tree views");
        addProb(t20, s20_4, "cur_tree_10", "Top and Bottom View of Binary Tree", "Medium", false, "GeeksforGeeks", "top view", "bottom view");

        SubtopicSpec s20_5 = addSubtopic(t20, "tree_ser", "Tree Serialization", false,
                "Encoding and reconstructing binary tree topology via preorder/level-order strings.",
                "serialize", "deserialize", "construct binary tree");
        addProb(t20, s20_5, "cur_tree_11", "Construct Binary Tree from Preorder and Inorder Traversal", "Medium", false, "LeetCode");
        addProb(t20, s20_5, "cur_tree_12", "Serialize and Deserialize Binary Tree", "Hard", true, "LeetCode");

        TopicSpec t21 = addTopic(21, "Binary Search Trees", "Data Structures", false,
                "BST ordering invariants, range bounds validation, kth smallest inorder traversal, and node deletion.");
        SubtopicSpec s21_1 = addSubtopic(t21, "bst_val", "BST Validation & Inorder Queries", false,
                "Leveraging strictly increasing inorder property for validation and kth selection.",
                "validate binary search", "kth smallest", "search in a binary search");
        addProb(t21, s21_1, "cur_bst_1", "Search in a Binary Search Tree", "Easy", false, "LeetCode");
        addProb(t21, s21_1, "cur_bst_2", "Validate Binary Search Tree", "Medium", false, "LeetCode");
        addProb(t21, s21_1, "cur_bst_3", "Kth Smallest Element in a BST", "Medium", false, "LeetCode");

        SubtopicSpec s21_2 = addSubtopic(t21, "bst_mod", "BST Construction, LCA & Deletion", false,
                "Exploiting split values for LCA, balanced height construction, and successor deletion.",
                "ancestor of a binary search tree", "sorted array to binary search", "delete node in a bst");
        addProb(t21, s21_2, "cur_bst_4", "Lowest Common Ancestor of a Binary Search Tree", "Medium", false, "LeetCode");
        addProb(t21, s21_2, "cur_bst_5", "Convert Sorted Array to Binary Search Tree", "Easy", false, "LeetCode");
        addProb(t21, s21_2, "cur_bst_6", "Delete Node in a BST", "Medium", false, "LeetCode");

        TopicSpec t22 = addTopic(22, "Heap and Priority Queue", "Data Structures", false,
                "Min/max binary heaps, Top-K streaming selection, k-way merging, and dual-heap medians.");
        SubtopicSpec s22_1 = addSubtopic(t22, "heap_topk", "Top-K & Scheduling Heaps", false,
                "Size-K heaps for dynamic extrema and greedy priority scheduling.",
                "stream", "stone weight", "task scheduler", "top k");
        addProb(t22, s22_1, "cur_heap_1", "Kth Largest Element in a Stream", "Easy", false, "LeetCode");
        addProb(t22, s22_1, "cur_heap_2", "Last Stone Weight", "Easy", false, "LeetCode");
        addProb(t22, s22_1, "cur_heap_3", "Task Scheduler", "Medium", false, "LeetCode");

        SubtopicSpec s22_2 = addSubtopic(t22, "heap_merge", "K-Way Merge & Streaming Median", false,
                "Multi-list heap merging and balanced max/min dual heaps.",
                "merge k", "median from data stream");
        addProb(t22, s22_2, "cur_heap_4", "Merge k Sorted Lists", "Hard", true, "LeetCode");
        addProb(t22, s22_2, "cur_heap_5", "Find Median from Data Stream", "Hard", true, "LeetCode");

        TopicSpec t23 = addTopic(23, "Trie", "Data Structures", false,
                "Prefix trees for O(L) dictionary search, wildcard branching, and bitwise XOR optimization.");
        SubtopicSpec s23_1 = addSubtopic(t23, "trie_impl", "Prefix Tree Implementation & Wildcards", false,
                "26-way child nodes, terminal flags, and recursive wildcard DFS.",
                "implement trie", "prefix tree", "add and search words");
        addProb(t23, s23_1, "cur_trie_1", "Implement Trie (Prefix Tree)", "Medium", false, "LeetCode", "implement trie", "prefix tree");
        addProb(t23, s23_1, "cur_trie_2", "Design Add and Search Words Data Structure", "Medium", false, "LeetCode");

        SubtopicSpec s23_2 = addSubtopic(t23, "trie_adv", "Bitwise XOR & Grid Word Trie", false,
                "Binary tries for maximum XOR pairs and pruned 2D grid word search.",
                "maximum xor", "word search ii");
        addProb(t23, s23_2, "cur_trie_3", "Maximum XOR of Two Numbers in an Array", "Medium", false, "LeetCode");
        addProb(t23, s23_2, "cur_trie_4", "Word Search II", "Hard", true, "LeetCode");

        TopicSpec t24 = addTopic(24, "Graphs", "Data Structures", false,
                "Adjacency traversals via BFS and DFS, undirected/directed cycle detection, and Kahn's topological sort.");
        SubtopicSpec s24_1 = addSubtopic(t24, "grp_bfs", "BFS", false,
                "Queue-based breadth-first expansion for unweighted shortest paths and multi-source spreading.",
                "bfs", "breadth-first", "islands", "rotting oranges", "shortest path in binary matrix");
        addProb(t24, s24_1, "cur_grp_1", "Number of Islands", "Medium", false, "LeetCode", "bfs");
        addProb(t24, s24_1, "cur_grp_2", "Rotting Oranges", "Medium", false, "LeetCode");
        addProb(t24, s24_1, "cur_grp_3", "Shortest Path in Binary Matrix", "Medium", false, "LeetCode");

        SubtopicSpec s24_2 = addSubtopic(t24, "grp_dfs", "DFS", false,
                "Recursive component exploration, cloning, and flood fill.",
                "dfs", "depth-first", "clone graph", "pacific atlantic", "max area of island");
        addProb(t24, s24_2, "cur_grp_4", "Clone Graph", "Medium", false, "LeetCode", "dfs");
        addProb(t24, s24_2, "cur_grp_5", "Max Area of Island", "Medium", false, "LeetCode");
        addProb(t24, s24_2, "cur_grp_6", "Pacific Atlantic Water Flow", "Medium", false, "LeetCode");

        SubtopicSpec s24_3 = addSubtopic(t24, "grp_cycle", "Cycle Detection", false,
                "Three-color recursion stacks for DAGs and parent-tracked DFS/BFS for undirected graphs.",
                "cycle", "course schedule", "safe states");
        addProb(t24, s24_3, "cur_grp_7", "Course Schedule", "Medium", false, "LeetCode", "cycle detection");
        addProb(t24, s24_3, "cur_grp_8", "Detect Cycle in an Undirected Graph", "Medium", false, "GeeksforGeeks");
        addProb(t24, s24_3, "cur_grp_9", "Find Eventual Safe States", "Medium", false, "LeetCode");

        SubtopicSpec s24_4 = addSubtopic(t24, "grp_topo", "Topological Sorting", false,
                "Kahn's indegree-0 queue algorithm and postorder DFS DAG ordering.",
                "topological", "course schedule ii", "alien dictionary");
        addProb(t24, s24_4, "cur_grp_10", "Course Schedule II", "Medium", false, "LeetCode", "topological sort");
        addProb(t24, s24_4, "cur_grp_11", "Topological Sort", "Medium", false, "GeeksforGeeks", "kahn algorithm");
        addProb(t24, s24_4, "cur_grp_12", "Alien Dictionary", "Hard", true, "LeetCode");

        TopicSpec t25 = addTopic(25, "Union Find (DSU)", "Data Structures", false,
                "Disjoint Set Union: find/union primitives, path compression, union by rank, and connectivity problems.");
        SubtopicSpec s25_1 = addSubtopic(t25, "dsu_basic", "Find and Union", false,
                "Component representative tracking and cycle/redundant-edge detection.",
                "find and union", "provinces", "redundant connection");
        addProb(t25, s25_1, "cur_dsu_1", "Number of Provinces", "Medium", false, "LeetCode", "find and union");
        addProb(t25, s25_1, "cur_dsu_2", "Redundant Connection", "Medium", false, "LeetCode");

        SubtopicSpec s25_2 = addSubtopic(t25, "dsu_path", "Path Compression", false,
                "Flattening parent pointers during find() for near-O(1) amortized lookups.",
                "path compression", "connected components", "accounts merge");
        addProb(t25, s25_2, "cur_dsu_3", "Number of Connected Components in an Undirected Graph", "Medium", false, "LeetCode", "path compression");
        addProb(t25, s25_2, "cur_dsu_4", "Accounts Merge", "Medium", false, "LeetCode");

        SubtopicSpec s25_3 = addSubtopic(t25, "dsu_rank", "Union by Rank", false,
                "Attaching shallower trees under taller roots to bound tree height to O(alpha(N)).",
                "union by rank", "equality equations", "graph valid tree");
        addProb(t25, s25_3, "cur_dsu_5", "Satisfiability of Equality Equations", "Medium", false, "LeetCode", "union by rank");
        addProb(t25, s25_3, "cur_dsu_6", "Graph Valid Tree", "Medium", false, "LeetCode");

        SubtopicSpec s25_4 = addSubtopic(t25, "dsu_conn", "Connectivity Problems", false,
                "Dynamic equivalence grouping across indices, grid cells, and stone coordinates.",
                "connectivity", "smallest string with swaps", "most stones removed");
        addProb(t25, s25_4, "cur_dsu_7", "Smallest String With Swaps", "Medium", false, "LeetCode", "connectivity");
        addProb(t25, s25_4, "cur_dsu_8", "Most Stones Removed with Same Row or Column", "Medium", false, "LeetCode");

        // =========================================================================
        // SECTION 4: Algorithms (26 - 32)
        // =========================================================================
        TopicSpec t26 = addTopic(26, "Greedy Algorithms", "Algorithms", false,
                "Local optimal choice guarantees, furthest reach scans, gas circuit balance, and interval packing.");
        SubtopicSpec s26_1 = addSubtopic(t26, "grd_scan", "Greedy Linear Scans", false,
                "Tracking maximum reachable frontier and surplus invariants in a single pass.",
                "jump game", "gas station");
        addProb(t26, s26_1, "cur_grd_1", "Jump Game", "Medium", false, "LeetCode");
        addProb(t26, s26_1, "cur_grd_2", "Jump Game II", "Medium", false, "LeetCode");
        addProb(t26, s26_1, "cur_grd_3", "Gas Station", "Medium", false, "LeetCode");

        SubtopicSpec s26_2 = addSubtopic(t26, "grd_part", "Greedy Selection & Partitioning", false,
                "Sorting small-to-large pairing and last-occurrence span partitioning.",
                "assign cookies", "partition labels", "hand of straights");
        addProb(t26, s26_2, "cur_grd_4", "Assign Cookies", "Easy", false, "LeetCode");
        addProb(t26, s26_2, "cur_grd_5", "Partition Labels", "Medium", false, "LeetCode");
        addProb(t26, s26_2, "cur_grd_6", "Hand of Straights", "Medium", false, "LeetCode");

        TopicSpec t27 = addTopic(27, "Backtracking", "Algorithms", false,
                "State-space exploration with choose-explore-unchoose and pruning bounds.");
        SubtopicSpec s27_1 = addSubtopic(t27, "bt_comb", "Subsets & Combinations", false,
                "Decision-tree inclusion/exclusion and index-ordered combination search.",
                "subsets", "combination sum", "letter combinations");
        addProb(t27, s27_1, "cur_bt_1", "Subsets", "Medium", false, "LeetCode");
        addProb(t27, s27_1, "cur_bt_2", "Combination Sum", "Medium", false, "LeetCode");
        addProb(t27, s27_1, "cur_bt_3", "Letter Combinations of a Phone Number", "Medium", false, "LeetCode");

        SubtopicSpec s27_2 = addSubtopic(t27, "bt_perm", "Permutations & Constraint Pruning", false,
                "Ordering visited states and queen/board validity pruning.",
                "permutations", "word search", "n-queens");
        addProb(t27, s27_2, "cur_bt_4", "Permutations", "Medium", false, "LeetCode");
        addProb(t27, s27_2, "cur_bt_5", "Word Search", "Medium", false, "LeetCode");
        addProb(t27, s27_2, "cur_bt_6", "N-Queens", "Hard", true, "LeetCode");

        TopicSpec t28 = addTopic(28, "Dynamic Programming", "Algorithms", false,
                "1D/2D DP, 0/1 Knapsack, LIS, LCS, grid DP, and bitmask subset transitions.");
        SubtopicSpec s28_1 = addSubtopic(t28, "dp_1d", "1D DP", false,
                "Single-index state recurrences for stairs, robbery choices, and unbounded coins.",
                "1d dp", "climbing stairs", "house robber", "coin change");
        addProb(t28, s28_1, "cur_dp_1", "Climbing Stairs", "Easy", false, "LeetCode", "1d dp");
        addProb(t28, s28_1, "cur_dp_2", "Min Cost Climbing Stairs", "Easy", false, "LeetCode");
        addProb(t28, s28_1, "cur_dp_3", "House Robber", "Medium", false, "LeetCode");
        addProb(t28, s28_1, "cur_dp_4", "Coin Change", "Medium", false, "LeetCode");

        SubtopicSpec s28_2 = addSubtopic(t28, "dp_2d", "2D DP", false,
                "Two-variable state tables for string alignment and interleaving.",
                "2d dp", "edit distance", "target sum", "interleaving string");
        addProb(t28, s28_2, "cur_dp_5", "Target Sum", "Medium", false, "LeetCode", "2d dp");
        addProb(t28, s28_2, "cur_dp_6", "Interleaving String", "Medium", false, "LeetCode");
        addProb(t28, s28_2, "cur_dp_7", "Edit Distance", "Hard", true, "LeetCode");

        SubtopicSpec s28_3 = addSubtopic(t28, "dp_knap", "Knapsack", false,
                "Capacity-bounded subset inclusion/exclusion and equal sum partitioning.",
                "knapsack", "partition equal subset sum");
        addProb(t28, s28_3, "cur_dp_8", "0/1 Knapsack Problem", "Medium", false, "GeeksforGeeks", "knapsack");
        addProb(t28, s28_3, "cur_dp_9", "Partition Equal Subset Sum", "Medium", false, "LeetCode");

        SubtopicSpec s28_4 = addSubtopic(t28, "dp_lis", "Longest Increasing Subsequence", false,
                "O(N^2) DP and O(N log N) patience sorting piles.",
                "longest increasing", "lis", "russian doll");
        addProb(t28, s28_4, "cur_dp_10", "Longest Increasing Subsequence", "Medium", false, "LeetCode", "lis");
        addProb(t28, s28_4, "cur_dp_11", "Russian Doll Envelopes", "Hard", true, "LeetCode");

        SubtopicSpec s28_5 = addSubtopic(t28, "dp_lcs", "Longest Common Subsequence", false,
                "Two-sequence prefix matching and distinct subsequence counting.",
                "longest common", "lcs", "distinct subsequences");
        addProb(t28, s28_5, "cur_dp_12", "Longest Common Subsequence", "Medium", false, "LeetCode", "lcs");
        addProb(t28, s28_5, "cur_dp_13", "Distinct Subsequences", "Hard", true, "LeetCode");

        SubtopicSpec s28_6 = addSubtopic(t28, "dp_grid", "Grid DP", false,
                "Top-down/left-right grid path counting and minimum cost matrix walks.",
                "grid dp", "unique paths", "minimum path sum");
        addProb(t28, s28_6, "cur_dp_14", "Unique Paths", "Medium", false, "LeetCode", "grid dp");
        addProb(t28, s28_6, "cur_dp_15", "Minimum Path Sum", "Medium", false, "LeetCode");

        SubtopicSpec s28_7 = addSubtopic(t28, "dp_bitmask", "Bitmask DP", false,
                "Exponential subset-state DP over N <= 20 visited masks.",
                "bitmask dp", "visiting all nodes", "k equal sum subsets");
        addProb(t28, s28_7, "cur_dp_16", "Partition to K Equal Sum Subsets", "Medium", true, "LeetCode", "bitmask dp");
        addProb(t28, s28_7, "cur_dp_17", "Shortest Path Visiting All Nodes", "Hard", true, "LeetCode", "bitmask dp");

        TopicSpec t29 = addTopic(29, "Bit Manipulation", "Algorithms", false,
                "XOR cancellation identities, set-bit counting, bitmasks, and bitwise arithmetic.");
        SubtopicSpec s29_1 = addSubtopic(t29, "bit_xor", "XOR Properties & Bit Counting", false,
                "Odd-occurrence cancellation and Kernighan's n & (n - 1) trick.",
                "single number", "number of 1 bits", "counting bits");
        addProb(t29, s29_1, "cur_bit_1", "Single Number", "Easy", false, "LeetCode");
        addProb(t29, s29_1, "cur_bit_2", "Number of 1 Bits", "Easy", false, "LeetCode");
        addProb(t29, s29_1, "cur_bit_3", "Counting Bits", "Easy", false, "LeetCode");

        SubtopicSpec s29_2 = addSubtopic(t29, "bit_arith", "Bitwise Arithmetic & Masks", false,
                "Carryless addition, bit reversal, and mod-3 bit column counting.",
                "sum of two integers", "reverse bits", "single number ii");
        addProb(t29, s29_2, "cur_bit_4", "Reverse Bits", "Easy", false, "LeetCode");
        addProb(t29, s29_2, "cur_bit_5", "Sum of Two Integers", "Medium", false, "LeetCode");
        addProb(t29, s29_2, "cur_bit_6", "Single Number II", "Medium", false, "LeetCode");

        TopicSpec t30 = addTopic(30, "Advanced Graph Algorithms", "Algorithms", true,
                "Shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), Minimum Spanning Trees (Prim, Kruskal), and Strongly Connected Components.");
        SubtopicSpec s30_1 = addSubtopic(t30, "agrp_dijk", "Dijkstra's Algorithm", false,
                "Greedy priority-queue edge relaxation for non-negative weighted shortest paths.",
                "dijkstra", "network delay", "maximum probability", "cheapest flights");
        addProb(t30, s30_1, "cur_agrp_1", "Network Delay Time (Dijkstra's Algorithm)", "Medium", false, "LeetCode", "network delay time", "dijkstra");
        addProb(t30, s30_1, "cur_agrp_2", "Path with Maximum Probability", "Medium", false, "LeetCode");
        addProb(t30, s30_1, "cur_agrp_3", "Cheapest Flights Within K Stops", "Medium", false, "LeetCode");

        SubtopicSpec s30_2 = addSubtopic(t30, "agrp_bf", "Bellman-Ford", false,
                "V-1 full edge relaxation passes handling negative edge weights and negative cycle detection.",
                "bellman-ford", "bellman ford", "negative weight cycle");
        addProb(t30, s30_2, "cur_agrp_4", "Shortest Paths with Negative Weights (Bellman-Ford)", "Medium", false, "GeeksforGeeks", "bellman-ford", "bellman ford");
        addProb(t30, s30_2, "cur_agrp_5", "Negative Weight Cycle Detection", "Medium", false, "GeeksforGeeks");

        SubtopicSpec s30_3 = addSubtopic(t30, "agrp_fw", "Floyd-Warshall", false,
                "O(V^3) intermediate-vertex dynamic programming for all-pairs shortest distances.",
                "floyd-warshall", "floyd warshall", "smallest number of neighbors");
        addProb(t30, s30_3, "cur_agrp_6", "Find the City With the Smallest Number of Neighbors at a Threshold Distance", "Medium", false, "LeetCode", "floyd-warshall", "floyd warshall");
        addProb(t30, s30_3, "cur_agrp_7", "All-Pairs Shortest Path (Floyd-Warshall)", "Medium", false, "GeeksforGeeks", "floyd-warshall");

        SubtopicSpec s30_4 = addSubtopic(t30, "agrp_prim", "Prim's Algorithm", false,
                "Min-heap frontier expansion from a root vertex to build a Minimum Spanning Tree.",
                "prim", "connect all points");
        addProb(t30, s30_4, "cur_agrp_8", "Min Cost to Connect All Points (Prim's Algorithm)", "Medium", false, "LeetCode", "min cost to connect all points", "prim's algorithm");
        addProb(t30, s30_4, "cur_agrp_9", "Minimum Spanning Tree (Prim's Algorithm)", "Medium", false, "GeeksforGeeks");

        SubtopicSpec s30_5 = addSubtopic(t30, "agrp_krus", "Kruskal's Algorithm", false,
                "Sorting all edges by weight and greedily merging disjoint components via Union Find.",
                "kruskal", "connecting cities", "water distribution");
        addProb(t30, s30_5, "cur_agrp_10", "Connecting Cities With Minimum Cost (Kruskal's Algorithm)", "Medium", false, "LeetCode", "kruskal");
        addProb(t30, s30_5, "cur_agrp_11", "Optimize Water Distribution in a Village", "Hard", true, "LeetCode", "kruskal's algorithm");

        SubtopicSpec s30_6 = addSubtopic(t30, "agrp_scc", "Strongly Connected Components", false,
                "Kosaraju two-pass transpose DFS and Tarjan low-link SCC/bridge decomposition.",
                "strongly connected", "kosaraju", "tarjan", "critical connections");
        addProb(t30, s30_6, "cur_agrp_12", "Strongly Connected Components (Kosaraju's Algorithm)", "Medium", false, "GeeksforGeeks", "kosaraju", "strongly connected components");
        addProb(t30, s30_6, "cur_agrp_13", "Critical Connections in a Network (Tarjan's Algorithm)", "Hard", true, "LeetCode", "critical connections", "tarjan");

        TopicSpec t31 = addTopic(31, "Advanced String Algorithms", "Algorithms", true,
                "Linear-time pattern matching and hashing: KMP, Rabin-Karp, Z Algorithm, Rolling Hash, Manacher's Algorithm, and string hashing.");
        SubtopicSpec s31_1 = addSubtopic(t31, "astr_kmp", "KMP (Knuth-Morris-Pratt)", false,
                "Longest Proper Prefix Suffix (LPS / pi array) construction for O(N + M) substring matching.",
                "kmp", "knuth-morris-pratt", "lps", "first occurrence", "happy prefix");
        addProb(t31, s31_1, "cur_astr_1", "Find the Index of the First Occurrence in a String (KMP)", "Medium", false, "LeetCode", "kmp", "kmp algorithm", "first occurrence in a string");
        addProb(t31, s31_1, "cur_astr_2", "Longest Happy Prefix (KMP LPS)", "Hard", true, "LeetCode", "longest happy prefix");

        SubtopicSpec s31_2 = addSubtopic(t31, "astr_rk", "Rabin-Karp", false,
                "Sliding modular fingerprint matching to detect multi-occurrences and repeated string patterns.",
                "rabin-karp", "rabin karp", "repeated string match", "duplicate substring");
        addProb(t31, s31_2, "cur_astr_3", "Repeated String Match (Rabin-Karp)", "Medium", false, "LeetCode", "rabin-karp", "rabin karp", "repeated string match");
        addProb(t31, s31_2, "cur_astr_4", "Longest Duplicate Substring (Rabin-Karp)", "Hard", true, "LeetCode", "longest duplicate substring");

        SubtopicSpec s31_3 = addSubtopic(t31, "astr_z", "Z Algorithm", false,
                "Linear Z-box maintenance computing longest prefix matches at every index.",
                "z algorithm", "z-algorithm", "z box", "scores of built strings");
        addProb(t31, s31_3, "cur_astr_5", "Pattern Searching (Z Algorithm)", "Medium", false, "GeeksforGeeks", "z-algorithm", "z algorithm", "pattern searching");
        addProb(t31, s31_3, "cur_astr_6", "Sum of Scores of Built Strings (Z Algorithm)", "Hard", true, "LeetCode", "sum of scores of built strings");

        SubtopicSpec s31_4 = addSubtopic(t31, "astr_roll", "Rolling Hash", false,
                "Polynomial base-P rolling hash windows for O(1) substring hash shifts.",
                "rolling hash", "echo substrings", "shortest palindrome");
        addProb(t31, s31_4, "cur_astr_7", "Distinct Echo Substrings (Rolling Hash)", "Medium", false, "LeetCode", "distinct echo substrings", "rolling hash");
        addProb(t31, s31_4, "cur_astr_8", "Shortest Palindrome (Rolling Hash)", "Hard", true, "LeetCode", "shortest palindrome");

        SubtopicSpec s31_5 = addSubtopic(t31, "astr_man", "Manacher's Algorithm", false,
                "O(N) mirrored radius expansion to find every odd and even palindrome center.",
                "manacher", "palindromic substring");
        addProb(t31, s31_5, "cur_astr_9", "Longest Palindromic Substring (Manacher's Algorithm)", "Medium", false, "LeetCode", "manacher", "manacher's algorithm");
        addProb(t31, s31_5, "cur_astr_10", "Palindromic Substrings (Manacher Linear Scan)", "Medium", false, "LeetCode");

        SubtopicSpec s31_6 = addSubtopic(t31, "astr_pm", "String Pattern Matching", false,
                "Exact and periodic string pattern matching reductions across rotated/repeated inputs.",
                "pattern matching", "repeated substring pattern", "shortest way to form");
        addProb(t31, s31_6, "cur_astr_11", "Repeated Substring Pattern", "Easy", false, "LeetCode", "string pattern matching");
        addProb(t31, s31_6, "cur_astr_12", "Shortest Way to Form String", "Medium", false, "LeetCode");

        SubtopicSpec s31_7 = addSubtopic(t31, "astr_hash", "String Hashing", false,
                "Double-modulus collision-resistant prefix hashing for O(1) substring equality.",
                "string hashing", "prefix hash", "binary codes of size k");
        addProb(t31, s31_7, "cur_astr_13", "Check If a String Contains All Binary Codes of Size K", "Medium", false, "LeetCode", "string hashing");
        addProb(t31, s31_7, "cur_astr_14", "Count Distinct Substrings via String Hashing", "Medium", false, "GeeksforGeeks", "count distinct substrings");

        TopicSpec t32 = addTopic(32, "Advanced Data Structures", "Algorithms", true,
                "Logarithmic range query and dynamic update trees: Segment Trees, Fenwick Trees (BIT), and Sparse Tables.");
        SubtopicSpec s32_1 = addSubtopic(t32, "ads_seg", "Segment Tree", false,
                "Binary interval trees supporting O(log N) range queries, point updates, and lazy propagation.",
                "segment tree", "range sum query - mutable", "smaller numbers after self");
        addProb(t32, s32_1, "cur_ads_1", "Range Sum Query - Mutable (Segment Tree)", "Medium", false, "LeetCode", "segment tree", "range sum query - mutable");
        addProb(t32, s32_1, "cur_ads_2", "Count of Smaller Numbers After Self", "Hard", true, "LeetCode");

        SubtopicSpec s32_2 = addSubtopic(t32, "ads_fen", "Fenwick Tree", false,
                "Binary Indexed Tree (BIT) leveraging lowbit (i & -i) for compact prefix sums and inversion queries.",
                "fenwick", "binary indexed tree", "bit", "reverse pairs");
        addProb(t32, s32_2, "cur_ads_3", "Binary Indexed Tree Range Query (Fenwick Tree)", "Medium", false, "GeeksforGeeks", "fenwick tree", "binary indexed tree");
        addProb(t32, s32_2, "cur_ads_4", "Reverse Pairs (Fenwick Tree)", "Hard", true, "LeetCode", "reverse pairs");

        SubtopicSpec s32_3 = addSubtopic(t32, "ads_sparse", "Sparse Table", false,
                "Power-of-two O(N log N) precomputation for O(1) idempotent RMQ / GCD range queries.",
                "sparse table", "rmq", "range minimum query");
        addProb(t32, s32_3, "cur_ads_5", "Static Range Minimum Query (Sparse Table)", "Medium", false, "GeeksforGeeks", "sparse table", "range minimum query");
        addProb(t32, s32_3, "cur_ads_6", "Maximum of Minimums Over Ranges (Sparse Table)", "Hard", true, "GeeksforGeeks");
    }

    private TopicSpec addTopic(int order, String category, String tier, boolean optional, String description) {
        TopicSpec spec = new TopicSpec(order, category, tier, optional, description);
        topics.add(spec);
        topicByCategory.put(category, spec);
        return spec;
    }

    private SubtopicSpec addSubtopic(TopicSpec topic, String id, String name, boolean optional,
                                     String description, String... keywords) {
        SubtopicSpec sub = new SubtopicSpec(id, topic.subtopics.size() + 1, name, topic.category, optional, description);
        sub.addKeywords(name.toLowerCase());
        sub.addKeywords(keywords);
        topic.subtopics.add(sub);
        return sub;
    }

    private void addProb(TopicSpec topic, SubtopicSpec subtopic, String id, String name, String difficulty,
                         boolean optional, String platform, String... aliases) {
        CuratedProblem cp = new CuratedProblem(id, name, topic.category, subtopic.name, difficulty, optional, platform, aliases);
        subtopic.problems.add(cp);
        topic.problems.add(cp);
    }

    public List<TopicSpec> getTopics() {
        return Collections.unmodifiableList(topics);
    }

    public List<String> getCanonicalCategories() {
        List<String> list = new ArrayList<>();
        for (TopicSpec t : topics) {
            list.add(t.category);
        }
        return list;
    }

    public int getTotalSubtopicCount() {
        int total = 0;
        for (TopicSpec t : topics) {
            total += t.subtopics.size();
        }
        return total;
    }

    public TopicSpec getTopicSpec(String category) {
        if (category == null) return null;
        return topicByCategory.get(toCanonicalCategory(category));
    }

    /**
     * Map any legacy 44-category, 30-category, or variant category string cleanly to one of the 32 Master Categories.
     */
    public static String toCanonicalCategory(String category) {
        if (category == null || category.isBlank()) return "Arrays";
        String norm = category.trim().toLowerCase();

        // 1. Exact 32 canonical lookup
        if (EXACT_CANONICAL_LOOKUP.containsKey(norm)) {
            return EXACT_CANONICAL_LOOKUP.get(norm);
        }

        // 2. Map legacy Fundamental categories cleanly without losing existing problem records
        if (norm.contains("variable") || norm.contains("data type")
                || norm.contains("input") && norm.contains("output") || norm.equals("i/o")
                || norm.contains("operator") || norm.contains("expression")
                || norm.contains("conditional") || norm.contains("if-else") || norm.contains("if else")
                || norm.contains("nested condition") || norm.contains("switch")
                || norm.contains("for loop") || norm.contains("while") || norm.contains("nested loop")
                || norm.equals("loops") || norm.equals("loop")
                || norm.contains("function") || norm.contains("method")
                || norm.contains("pass by value") || norm.contains("pass by reference")
                || norm.contains("parameter") || norm.contains("return value")
                || norm.contains("logic building") || norm.contains("syntax")
                || norm.equals("basic programming")) {
            return "Basic Programming";
        }
        if (norm.contains("digit") || norm.contains("number-based") || norm.contains("number based")
                || norm.contains("number and digit")) {
            return "Number and Digit Problems";
        }
        if (norm.contains("basic math") || norm.contains("number theory")
                || norm.equals("math") || norm.contains("mathematics")) {
            return "Mathematics";
        }
        if (norm.contains("pattern print") || norm.contains("star pattern") || norm.contains("pattern problem")) {
            return "Pattern Problems";
        }
        if (norm.contains("time") && norm.contains("complexity")
                || norm.contains("space complexity") || norm.contains("big-o")) {
            return "Time and Space Complexity";
        }
        if (norm.contains("recur")) {
            return "Recursion";
        }

        // 3. Map Specialized Algorithms / Data Structures (most specific first)
        if (norm.contains("kmp") || norm.contains("rabin") || norm.contains("z-algorithm")
                || norm.contains("z algorithm") || norm.contains("manacher")
                || norm.contains("rolling hash") || norm.contains("string hashing")
                || norm.contains("pattern match") || norm.contains("advanced string")) {
            return "Advanced String Algorithms";
        }
        if (norm.contains("segment tree") || norm.contains("fenwick") || norm.contains("binary indexed")
                || norm.contains("sparse table") || norm.contains("advanced data structure")) {
            return "Advanced Data Structures";
        }
        if (norm.contains("dijkstra") || norm.contains("bellman") || norm.contains("floyd")
                || norm.contains("prim") || norm.contains("kruskal")
                || norm.contains("strongly connected") || norm.contains("kosaraju")
                || norm.contains("advanced graph")) {
            return "Advanced Graph Algorithms";
        }
        if (norm.contains("union find") || norm.contains("dsu") || norm.contains("disjoint set")) {
            return "Union Find (DSU)";
        }

        if (norm.contains("sliding window")) return "Sliding Window";
        if (norm.contains("two pointer")) return "Two Pointers";
        if (norm.contains("prefix sum")) return "Prefix Sum";
        if (norm.contains("interval")) return "Intervals";
        if (norm.contains("matrix") || norm.contains("2d grid")) return "Matrix";
        if (norm.contains("trie") || norm.contains("prefix tree")) return "Trie";
        if (norm.contains("binary search tree") || norm.contains("bst")) return "Binary Search Trees";
        if (norm.contains("binary search") || norm.contains("search")) return "Searching and Binary Search";
        if (norm.contains("heap") || norm.contains("priority queue")) return "Heap and Priority Queue";
        if (norm.contains("backtrack")) return "Backtracking";
        if (norm.contains("bit") || norm.contains("xor")) return "Bit Manipulation";
        if (norm.contains("array")) return "Arrays";
        if (norm.contains("string")) return "Strings";
        if (norm.contains("hash") || norm.contains("map") || norm.contains("set")) return "Hashing";
        if (norm.contains("sort")) return "Sorting";
        if (norm.contains("linked") || norm.contains("list")) return "Linked Lists";
        if (norm.contains("stack")) return "Stack";
        if (norm.contains("queue") || norm.contains("deque")) return "Queue and Deque";
        if (norm.contains("tree")) return "Trees and Binary Trees";
        if (norm.contains("greedy")) return "Greedy Algorithms";
        if (norm.contains("graph")) return "Graphs";
        if (norm.contains("dynamic") || norm.equals("dp")) return "Dynamic Programming";

        return "Arrays";
    }

    /**
     * Resolve the specific SubtopicSpec name for a user problem (using stored subtopic,
     * curated problem match, or keyword heuristics on name/notes/legacy category).
     */
    public String inferSubtopic(DSAProblem p) {
        if (p == null) return "";
        String canonicalCat = toCanonicalCategory(p.getCategory());
        TopicSpec spec = topicByCategory.get(canonicalCat);
        if (spec == null) return "";

        // 1. Explicit subtopic field stored on record
        if (p.getSubtopic() != null && !p.getSubtopic().isBlank()) {
            String rawSub = p.getSubtopic().trim().toLowerCase();
            for (SubtopicSpec sub : spec.subtopics) {
                if (sub.name.equalsIgnoreCase(rawSub)) return sub.name;
            }
            for (SubtopicSpec sub : spec.subtopics) {
                if (sub.name.toLowerCase().contains(rawSub) || rawSub.contains(sub.name.toLowerCase())) {
                    return sub.name;
                }
            }
        }

        // 2. Match against curated problem title or aliases
        for (SubtopicSpec sub : spec.subtopics) {
            for (CuratedProblem cp : sub.problems) {
                if (matchesCuratedProblem(p, cp)) {
                    return sub.name;
                }
            }
        }

        // 3. Heuristic keyword match on title + notes + raw legacy category
        return inferSubtopicFromText(spec, p.getName(), p.getCategory(), p.getNotes());
    }

    public String inferSubtopicForDetails(String name, String canonicalCategory, String notes) {
        TopicSpec spec = topicByCategory.get(canonicalCategory);
        if (spec == null) return "";
        DSAProblem dummy = new DSAProblem();
        dummy.setName(name);
        dummy.setCategory(canonicalCategory);
        dummy.setNotes(notes);
        for (SubtopicSpec sub : spec.subtopics) {
            for (CuratedProblem cp : sub.problems) {
                if (matchesCuratedProblem(dummy, cp)) {
                    return sub.name;
                }
            }
        }
        return inferSubtopicFromText(spec, name, canonicalCategory, notes);
    }

    private String inferSubtopicFromText(TopicSpec spec, String name, String rawCategory, String notes) {
        String combined = ((name != null ? name : "") + " " + (rawCategory != null ? rawCategory : "") + " " + (notes != null ? notes : ""))
                .toLowerCase();
        String bestSubtopic = "";
        int bestLength = 0;

        for (SubtopicSpec sub : spec.subtopics) {
            for (String kw : sub.keywords) {
                if (combined.contains(kw) && kw.length() > bestLength) {
                    bestLength = kw.length();
                    bestSubtopic = sub.name;
                }
            }
        }
        return bestSubtopic;
    }

    public static String normalizeTitle(String title) {
        if (title == null) return "";
        String lower = title.trim().toLowerCase();
        String noParens = lower.replaceAll("\\s*\\([^)]*\\)", "").trim();
        return noParens.replaceAll("\\s+", " ");
    }

    public static boolean matchesCuratedProblem(DSAProblem userProb, CuratedProblem curated) {
        if (userProb == null || userProb.getName() == null || curated == null) return false;
        String rawUser = userProb.getName().trim().toLowerCase();
        String normUser = normalizeTitle(userProb.getName());
        String rawCurated = curated.name.trim().toLowerCase();
        String normCurated = normalizeTitle(curated.name);

        if (rawUser.equals(rawCurated) || normUser.equals(normCurated)) {
            return true;
        }
        for (String alias : curated.aliases) {
            String a = alias.trim().toLowerCase();
            if (rawUser.equals(a) || normUser.equals(a)) {
                return true;
            }
        }
        return false;
    }

    public List<Map<String, Object>> getCurriculumWithProgress(List<DSAProblem> userProblems) {
        if (userProblems == null) userProblems = Collections.emptyList();

        List<Map<String, Object>> result = new ArrayList<>();
        for (TopicSpec spec : topics) {
            int easyCompleted = 0;
            int mediumCompleted = 0;
            int hardCompleted = 0;

            Set<String> seenUnique = new HashSet<>();
            List<DSAProblem> topicCompleted = new ArrayList<>();
            List<DSAProblem> topicInProgress = new ArrayList<>();

            // Per-subtopic tracking
            for (DSAProblem p : userProblems) {
                if (p == null) continue;
                String canonical = toCanonicalCategory(p.getCategory());
                if (!canonical.equals(spec.category)) continue;

                String status = p.getStatus() != null ? p.getStatus().trim() : "Completed";
                if ("Completed".equalsIgnoreCase(status)) {
                    String key = normalizeTitle(p.getName());
                    if (key.isEmpty()) key = p.getId();
                    if (seenUnique.add(key)) {
                        topicCompleted.add(p);
                        String diff = p.getDifficulty() != null ? p.getDifficulty().trim() : "Medium";
                        if ("Easy".equalsIgnoreCase(diff)) easyCompleted++;
                        else if ("Hard".equalsIgnoreCase(diff)) hardCompleted++;
                        else mediumCompleted++;
                    }
                } else if ("In Progress".equalsIgnoreCase(status) || "Attempted".equalsIgnoreCase(status)) {
                    topicInProgress.add(p);
                }
            }

            List<Map<String, Object>> flatProblemMaps = new ArrayList<>();
            for (CuratedProblem cp : spec.problems) {
                boolean comp = false;
                boolean inProg = false;
                String matchedId = null;

                for (DSAProblem up : topicCompleted) {
                    if (matchesCuratedProblem(up, cp)) {
                        comp = true;
                        matchedId = up.getId();
                        break;
                    }
                }
                if (!comp) {
                    for (DSAProblem up : topicInProgress) {
                        if (matchesCuratedProblem(up, cp)) {
                            inProg = true;
                            matchedId = up.getId();
                            break;
                        }
                    }
                }
                flatProblemMaps.add(cp.toMap(comp, inProg, matchedId));
            }

            Map<String, Object> topicMap = new LinkedHashMap<>();
            topicMap.put("order", spec.order);
            topicMap.put("category", spec.category);
            topicMap.put("tier", spec.tier);
            topicMap.put("optional", spec.optional);
            topicMap.put("description", spec.description);
            topicMap.put("easyCompleted", easyCompleted);
            topicMap.put("mediumCompleted", mediumCompleted);
            topicMap.put("hardCompleted", hardCompleted);
            topicMap.put("totalCompleted", topicCompleted.size());
            topicMap.put("practiced", !topicCompleted.isEmpty());
            topicMap.put("availableProblemsCount", spec.problems.size());
            topicMap.put("problems", flatProblemMaps);

            result.add(topicMap);
        }

        return result;
    }
}
