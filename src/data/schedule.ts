import { DailyTask, SubjectId, TimeBlock } from '../types';

export const PREP_START_DATE = '2026-12-06';
export const PREP_END_DATE = '2026-12-30';
export const TCS_EXAM_DATE = '2026-12-31';
export const DELOITTE_REVISION_DATE = '2027-01-01';
export const DELOITTE_EXAM_DATE = '2027-01-02';
export const TOTAL_PREP_DAYS = 25;

export const INITIAL_TIME_BLOCKS: TimeBlock[] = [
  {
    id: 'tb-quant',
    label: 'Quantitative Aptitude + DI',
    startTime: '08:00',
    endTime: '09:30',
    defaultMinutes: 90,
    subjectId: 'quant',
  },
  {
    id: 'tb-reasoning',
    label: 'Logical Reasoning',
    startTime: '09:45',
    endTime: '10:45',
    defaultMinutes: 60,
    subjectId: 'reasoning',
  },
  {
    id: 'tb-verbal',
    label: 'Verbal Ability',
    startTime: '11:00',
    endTime: '11:45',
    defaultMinutes: 45,
    subjectId: 'verbal',
  },
  {
    id: 'tb-writing',
    label: 'English Writing',
    startTime: '11:45',
    endTime: '12:15',
    defaultMinutes: 30,
    subjectId: 'writing',
  },
  {
    id: 'tb-java',
    label: 'Java + Pseudocode',
    startTime: '13:30',
    endTime: '14:15',
    defaultMinutes: 45,
    subjectId: 'java',
  },
  {
    id: 'tb-dsa',
    label: 'DSA + Coding',
    startTime: '14:15',
    endTime: '15:45',
    defaultMinutes: 90,
    subjectId: 'dsa',
  },
  {
    id: 'tb-corecs',
    label: 'Core CS + Technical MCQs',
    startTime: '16:15',
    endTime: '17:15',
    defaultMinutes: 60,
    subjectId: 'core_cs',
  },
  {
    id: 'tb-revision',
    label: 'Revision + Timed Test',
    startTime: '19:00',
    endTime: '19:30',
    defaultMinutes: 30,
    subjectId: 'revision',
  },
];

function addDaysToIso(isoDate: string, offset: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  return dt.toISOString().slice(0, 10);
}

interface RawTaskSpec {
  subjectId: SubjectId | 'revision';
  timeBlockId: string;
  topic: string;
  description: string;
  targetQuestions: number;
  estimatedMinutes: number;
}

const DAY_SPECS: Record<number, RawTaskSpec[]> = {
  // WEEK 1 – FOUNDATION (DEC 6–12)
  1: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Percentages & Tabular DI', description: 'Core percentage conversions, successive changes, and tabular DI sets.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Number series', description: 'Identify arithmetic, geometric, difference, and alternating patterns.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Grammar fundamentals', description: 'Parts of speech, subject-verb agreement basics, and sentence structure.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Java variables and data types', description: 'Primitive types, type casting, operators, and output tracing.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 number-based coding problems', description: 'Solve prime check, palindrome, and Armstrong/Fibonacci number problems.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OOPS fundamentals', description: 'Classes, objects, constructors, and object lifecycle MCQs.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  2: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Ratio and proportion & Bar graph DI', description: 'Ratio scaling, partnerships, and multi-bar DI interpretation.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Coding-decoding', description: 'Letter shifts, symbol substitution, and word-pair coding.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Tenses', description: 'Sequence of tenses, perfect forms, and tense consistency.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'If-else and loops', description: 'Branching logic, for/while loops, and loop-tracing pseudocode.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 basic coding problems', description: 'Solve 3 foundational logic and iteration coding problems.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'DBMS keys', description: 'Super key, candidate key, primary key, foreign key, and ER constraints.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  3: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Profit and loss & Pie chart DI', description: 'Markup, discount, successive discounts, and pie chart ratios.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Blood relations', description: 'Family tree mapping and coded relation expressions.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Articles and prepositions', description: 'Definite/indefinite articles and fixed prepositional usage.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Arrays', description: '1D/2D array traversal, bounds, and array pseudocode tracing.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 array problems', description: 'Solve second largest, reverse array, and rotation/frequency basics.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'SQL basics', description: 'SELECT, WHERE, GROUP BY, HAVING, ORDER BY, and aggregate queries.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  4: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Averages & Line graph DI', description: 'Weighted averages, replacement cases, and line trend DI.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Directions', description: 'Cardinal paths, shadows, turns, and shortest distance problems.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Error spotting', description: 'Identify grammatical errors across modifiers, pronouns, and verbs.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Strings', description: 'String immutability, StringBuilder, and string manipulation tracing.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 string problems', description: 'Solve palindrome string, anagram check, and character counting.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Operating Systems fundamentals', description: 'Kernel vs user mode, system calls, OS architecture, and states.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  5: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Time and work & Mixed DI', description: 'LCM efficiency method, pipes/cisterns, and mixed DI sets.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Syllogisms', description: 'Venn diagram method for standard and possibility conclusions.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Sentence completion', description: 'Context clues, tone matching, and double-blank completion.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Searching', description: 'Linear and binary search implementation and trace dry runs.', targetQuestions: 12, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 coding problems', description: 'Solve 3 searching and array manipulation coding problems.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OOPS pillars', description: 'Encapsulation, abstraction, inheritance, and polymorphism MCQs.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  6: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Time, speed and distance', description: 'Relative speed, trains, boats and streams, and average speed.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Seating arrangements', description: 'Linear and circular seating constraints with multi-variable clues.', targetQuestions: 15, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Para jumbles', description: 'Mandatory pairs, pronoun antecedents, and opening/closing lines.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Sorting', description: 'Bubble, selection, insertion, and merge/quick sort concepts.', targetQuestions: 12, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: '3 coding problems', description: 'Solve 3 sorting and array transformation coding problems.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'DBMS normalization', description: '1NF, 2NF, 3NF, BCNF, functional dependencies, and anomalies.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  7: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Arithmetic revision & DI test', description: 'Review Week 1 arithmetic formulas and complete timed DI test.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Reasoning test', description: 'Timed Week 1 sectional test covering series, coding, relations, and syllogisms.', targetQuestions: 25, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Verbal sectional test', description: 'Timed grammar, error spotting, and para jumble assessment.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Coding test', description: 'Timed 2-3 problem coding test covering numbers, arrays, and strings.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Weekly technical MCQ test', description: 'Timed test on OOPS, DBMS keys/normalization, SQL, and OS basics.', targetQuestions: 30, estimatedMinutes: 60 },
  ],

  // WEEK 2 – PROBLEM SOLVING (DEC 13–19)
  8: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Simple and compound interest', description: 'Effective rate tricks, CI-SI difference, and installments.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Puzzles', description: 'Scheduling, floor-based, and attribute matching puzzles.', targetQuestions: 15, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Reading comprehension', description: 'Main idea, inference, tone, and detail-based passages.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'HashMap', description: 'Solve HashMap lookup, two-sum, and duplicate detection problems.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'SQL joins', description: 'INNER, LEFT, RIGHT, FULL, SELF joins, and subqueries.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  9: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Mixtures', description: 'Alligation rule, repeated dilution, and weighted mixtures.', targetQuestions: 20, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Data sufficiency', description: 'Determine statement sufficiency without redundant computation.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Vocabulary', description: 'Synonyms, antonyms, contextual words, and common idioms.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Frequency counting', description: 'Frequency arrays, character maps, and majority/unique element problems.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OS processes and threads', description: 'PCB, context switching, multithreading models, and IPC.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  10: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'HCF and LCM', description: 'Remainder theorems, co-primes, and divisibility properties.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Seating arrangements', description: 'Complex two-row and inward/outward circular arrangements.', targetQuestions: 15, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Para jumbles', description: '5-sentence para jumbles and odd-sentence-out practice.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Recursion', description: 'Base cases, call stack tracing, subsets, and factorial/power problems.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OS scheduling', description: 'FCFS, SJF, SRTF, Round Robin turnaround/waiting time problems.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  11: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Probability', description: 'Coins, dice, cards, conditional probability, and complementary events.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Statement and conclusion', description: 'Logical inference, assumptions, and strong vs weak arguments.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Grammar test', description: 'Timed drill on error spotting, sentence correction, and modifiers.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Stack and queue', description: 'Valid parentheses, next greater element, and queue-using-stacks.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Computer Networks OSI model', description: '7 OSI layers, PDUs, devices (switch/router), and layer protocols.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  12: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Permutations and combinations', description: 'Counting principles, circular arrangements, and selection formulas.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Syllogisms', description: 'Either-or cases, negative statements, and reverse syllogisms.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Reading comprehension', description: 'Timed long-passage RC with inference and vocabulary-in-context.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Binary search', description: 'Sorted search variants, lower/upper bound, and rotated array search.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'TCP/IP and DNS', description: 'TCP 3-way handshake, TCP vs UDP, IP classes, HTTP, and DNS resolution.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  13: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Advanced DI', description: 'Caselet DI, multi-chart synthesis, and approximation speed drills.', targetQuestions: 20, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Mixed puzzles', description: 'Mixed analytical puzzles combining ranking, blood relations, and directions.', targetQuestions: 15, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Sentence completion', description: 'Advanced contextual vocabulary and cohesive sentence completion.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Array and string practice', description: 'Two pointers, sliding window, and subarray problems.', targetQuestions: 4, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Java OOPS MCQs', description: 'Overloading, overriding, interfaces, collections, and exception MCQs.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  14: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Full aptitude and reasoning mock', description: 'Combined timed aptitude + logical reasoning mock test.', targetQuestions: 50, estimatedMinutes: 90 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Verbal mock', description: 'Full-length timed verbal ability section mock.', targetQuestions: 30, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Coding mock', description: 'Timed coding assessment (2 easy-medium + 1 medium problem).', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Pseudocode test', description: 'Timed output prediction and loop/recursion pseudocode test.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Technical MCQ test', description: 'Full Core CS MCQ mock across OOPS, DBMS, OS, CN, and Java.', targetQuestions: 30, estimatedMinutes: 60 },
  ],

  // WEEK 3 – COMPANY-SPECIFIC PREPARATION (DEC 20–26)
  15: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'TCS numerical practice', description: 'TCS NQT foundation & advanced numerical ability patterns.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Advanced reasoning', description: 'TCS-level visual, arrangement, and data sufficiency sets.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'TCS verbal', description: 'Cloze tests, error spotting, and reading comprehension drills.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Java coding', description: 'Implement TCS NQT style string and number problems in Java.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OOPS MCQs', description: 'Runtime polymorphism, abstract classes, and Java OOPS tricky MCQs.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  16: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'TCS advanced quantitative and DI', description: 'TCS NQT Advanced section quant problems and multi-table DI.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Reading comprehension', description: 'Inference-heavy RC passages under strict 12-minute timers.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'TCS medium-level coding', description: 'Solve 2-3 TCS Digital/Prime medium coding problems with edge cases.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'DBMS and SQL MCQs', description: 'ACID, transactions, indexing, joins, and nested SQL MCQs.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  17: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Deloitte aptitude mock', description: 'Deloitte NLA style aptitude & quantitative speed mock.', targetQuestions: 30, estimatedMinutes: 90 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Deloitte verbal practice', description: 'Grammar, sentence correction, and comprehension for Deloitte NLA.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Deloitte coding', description: 'Practice Deloitte-style input parsing, array, and string problems.', targetQuestions: 3, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'OS and CN MCQs', description: 'Deadlocks, paging, scheduling, TCP/UDP, and HTTP/DNS MCQs.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  18: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Infosys mathematical ability', description: 'Infosys puzzle-style math, P&C, probability, and crypto-arithmetic.', targetQuestions: 25, estimatedMinutes: 90 },
    { subjectId: 'reasoning', timeBlockId: 'tb-reasoning', topic: 'Infosys reasoning', description: 'Syllogisms, data sufficiency, and visual/deductive reasoning.', targetQuestions: 20, estimatedMinutes: 60 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Infosys verbal', description: 'Critical reasoning, theme detection, and sentence correction.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Infosys pseudocode', description: 'Bitwise operators, recursion tracing, and nested loop pseudocode.', targetQuestions: 20, estimatedMinutes: 45 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Java MCQs', description: 'Collections, String pool, exception hierarchy, and JVM memory MCQs.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  19: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'TCS advanced quant and reasoning', description: 'Mixed high-difficulty quant and reasoning practice set.', targetQuestions: 30, estimatedMinutes: 90 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Timed verbal test', description: '25-minute full verbal simulation with review.', targetQuestions: 25, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Two timed coding problems', description: 'Simulate 45-min + 45-min coding window with clean edge-case tests.', targetQuestions: 2, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Core CS revision', description: 'Revise weak concepts from OOPS, DBMS, OS, and CN.', targetQuestions: 25, estimatedMinutes: 60 },
  ],
  20: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Deloitte aptitude and reasoning mock', description: 'Combined timed mock matching Deloitte NLA pattern.', targetQuestions: 35, estimatedMinutes: 90 },
    { subjectId: 'writing', timeBlockId: 'tb-writing', topic: 'Email writing', description: 'Write 2 formal workplace emails with tone and clarity review.', targetQuestions: 2, estimatedMinutes: 30 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Coding and pseudocode', description: 'Timed Deloitte coding + pseudocode output prediction drill.', targetQuestions: 10, estimatedMinutes: 90 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'DBMS/OS/CN revision', description: 'Rapid-fire revision of SQL joins, deadlocks, paging, and OSI.', targetQuestions: 30, estimatedMinutes: 60 },
  ],
  21: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Infosys aptitude mock', description: 'Full Infosys mathematical and logical reasoning mock.', targetQuestions: 30, estimatedMinutes: 90 },
    { subjectId: 'writing', timeBlockId: 'tb-writing', topic: 'English writing', description: 'Timed essay and passage summarization practice.', targetQuestions: 2, estimatedMinutes: 30 },
    { subjectId: 'java', timeBlockId: 'tb-java', topic: 'Infosys pseudocode', description: 'Timed Infosys pseudocode set focusing on recursion and bitwise logic.', targetQuestions: 15, estimatedMinutes: 45 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Technical MCQ mock', description: 'Full 40-question Core CS + Java MCQ mock.', targetQuestions: 40, estimatedMinutes: 60 },
  ],

  // WEEK 4 – FINAL PREPARATION (DEC 27–30)
  22: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Full TCS NQT mock', description: 'Complete end-to-end TCS NQT simulation under exam conditions.', targetQuestions: 65, estimatedMinutes: 150 },
    { subjectId: 'revision', timeBlockId: 'tb-revision', topic: 'Mistake analysis', description: 'Log every incorrect/guessed question into the Mistake Notebook.', targetQuestions: 20, estimatedMinutes: 60 },
  ],
  23: [
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Deloitte-style mock', description: 'Full Deloitte NLA style aptitude, verbal, and technical mock.', targetQuestions: 55, estimatedMinutes: 120 },
    { subjectId: 'core_cs', timeBlockId: 'tb-corecs', topic: 'Technical MCQ revision', description: 'Revise flagged Core CS, Java, SQL, and CN questions.', targetQuestions: 35, estimatedMinutes: 60 },
  ],
  24: [
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'TCS advanced coding mock', description: 'Timed 2-question TCS NQT Advanced coding simulation.', targetQuestions: 2, estimatedMinutes: 90 },
    { subjectId: 'revision', timeBlockId: 'tb-revision', topic: 'Quant, reasoning and verbal revision', description: 'Targeted revision of weak topics and unresolved mistakes.', targetQuestions: 30, estimatedMinutes: 90 },
  ],
  25: [
    { subjectId: 'revision', timeBlockId: 'tb-revision', topic: 'Final TCS revision', description: 'High-level review of TCS NQT exam strategy and section timing.', targetQuestions: 10, estimatedMinutes: 45 },
    { subjectId: 'quant', timeBlockId: 'tb-quant', topic: 'Formula revision', description: 'Read through arithmetic, P&C, probability, and geometry formula notes.', targetQuestions: 0, estimatedMinutes: 45 },
    { subjectId: 'dsa', timeBlockId: 'tb-dsa', topic: 'Coding pattern revision', description: 'Review two pointers, HashMap frequency, sliding window, and edge cases.', targetQuestions: 5, estimatedMinutes: 45 },
    { subjectId: 'verbal', timeBlockId: 'tb-verbal', topic: 'Light practice', description: 'Light warm-up set to stay sharp without burnout.', targetQuestions: 10, estimatedMinutes: 30 },
    { subjectId: 'revision', timeBlockId: 'tb-revision', topic: 'Sleep early', description: 'Pack exam documents, stay calm, and get 8 hours of rest before Dec 31.', targetQuestions: 0, estimatedMinutes: 15 },
  ],
};

export function buildInitialSchedule(): DailyTask[] {
  const tasks: DailyTask[] = [];
  for (let day = 1; day <= 25; day++) {
    const date = addDaysToIso(PREP_START_DATE, day - 1);
    const specs = DAY_SPECS[day] || [];
    specs.forEach((spec, idx) => {
      tasks.push({
        id: `day-${day}-task-${idx + 1}`,
        dayNumber: day,
        date,
        timeBlockId: spec.timeBlockId,
        subjectId: spec.subjectId,
        topic: spec.topic,
        description: spec.description,
        targetQuestions: spec.targetQuestions,
        estimatedMinutes: spec.estimatedMinutes,
        completed: false,
        actualQuestionsSolved: 0,
        notes: '',
      });
    });
  }
  return tasks;
}

export const WEEK_LABELS = [
  { week: 1, title: 'Week 1 – Foundation', range: 'Dec 6 – Dec 12', startDay: 1, endDay: 7 },
  { week: 2, title: 'Week 2 – Problem Solving', range: 'Dec 13 – Dec 19', startDay: 8, endDay: 14 },
  { week: 3, title: 'Week 3 – Company-Specific Prep', range: 'Dec 20 – Dec 26', startDay: 15, endDay: 21 },
  { week: 4, title: 'Week 4 – Final Preparation', range: 'Dec 27 – Dec 30', startDay: 22, endDay: 25 },
];
