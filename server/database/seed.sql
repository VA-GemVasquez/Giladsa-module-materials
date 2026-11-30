-- ============================================================================
-- GILADSA Lessons Manager - Seed Data
-- ============================================================================
-- Seeds 6 Learning Atlas modules (levels 1-6) and 8 sample DSA lessons with
-- learning objectives and ordered lesson sections.
-- ============================================================================

BEGIN;

-- 1. Seed Modules (Learning Atlas Levels 1-6)
INSERT INTO modules (level_number, title, description) VALUES
(1, 'Foundations and Big-O', 'Core algorithmic thinking, time and space complexity, and asymptotic notation.'),
(2, 'Linear Data Structures', 'Sequential data storage and access patterns using arrays, linked lists, stacks, and queues.'),
(3, 'Sorting', 'Comparison-based and divide-and-conquer algorithms for ordering collections.'),
(4, 'Searching and Recursion', 'Efficient element lookup strategies and recursive problem decomposition.'),
(5, 'Trees', 'Hierarchical data structures including binary trees, BSTs, and balanced traversals.'),
(6, 'Graphs', 'Networks of vertices and edges, graph representations, BFS, DFS, and shortest paths.')
ON CONFLICT (level_number) DO NOTHING;

-- 2. Seed 8 Sample Lessons
INSERT INTO lessons (module_id, title, slug, summary, difficulty, estimated_minutes, xp_reward, order_index, is_published)
VALUES
(
    (SELECT id FROM modules WHERE level_number = 1),
    'Big-O Notation and Complexity Analysis',
    'big-o-notation',
    'Learn how to measure algorithm efficiency as input size grows using Big-O time and space complexity.',
    'Beginner',
    25,
    100,
    1,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 2),
    'Arrays and Contiguous Memory',
    'arrays-contiguous-memory',
    'Understand how fixed and dynamic arrays store elements in contiguous memory and support O(1) indexing.',
    'Beginner',
    20,
    100,
    1,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 2),
    'Linked Lists: Singly and Doubly',
    'linked-lists',
    'Explore node-based linear structures, pointer manipulation, and trade-offs compared to arrays.',
    'Intermediate',
    35,
    150,
    2,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 2),
    'Stacks and LIFO Operations',
    'stacks-lifo',
    'Master Last-In, First-Out data structures for expression evaluation, undo history, and call stacks.',
    'Beginner',
    20,
    100,
    3,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 2),
    'Queues and FIFO Scheduling',
    'queues-fifo',
    'Implement First-In, First-Out queues and circular buffers for task scheduling and breadth-first traversal.',
    'Beginner',
    25,
    110,
    4,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 3),
    'Bubble Sort and Basic Swapping',
    'bubble-sort',
    'Step through adjacent comparisons and swaps to understand quadratic O(n^2) sorting and early-exit optimization.',
    'Beginner',
    20,
    100,
    1,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 4),
    'Binary Search on Sorted Arrays',
    'binary-search',
    'Halve the search space on every comparison to locate targets in O(log n) time.',
    'Intermediate',
    30,
    150,
    1,
    true
),
(
    (SELECT id FROM modules WHERE level_number = 4),
    'Recursion and the Call Stack',
    'recursion-call-stack',
    'Break complex problems into base cases and recursive steps while tracing stack frames in memory.',
    'Intermediate',
    35,
    175,
    2,
    true
)
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Learning Objectives & Sections for each lesson

-- Lesson 1: Big-O Notation
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Explain why Big-O measures growth rate rather than exact wall-clock seconds.' FROM lessons WHERE slug = 'big-o-notation'
UNION ALL
SELECT id, 2, 'Identify O(1), O(log n), O(n), and O(n^2) time complexities in code snippets.' FROM lessons WHERE slug = 'big-o-notation'
UNION ALL
SELECT id, 3, 'Simplify complexity expressions by dropping constants and lower-order terms.' FROM lessons WHERE slug = 'big-o-notation';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Why Asymptotic Analysis Matters',
'Hardware speeds vary across machines, so computer scientists measure how the number of operations scales with input size n. Big-O describes the upper bound of an algorithm''s growth rate.',
NULL
FROM lessons WHERE slug = 'big-o-notation'
UNION ALL
SELECT id, 2, 'Common Complexity Classes',
'Constant time O(1) executes in a single step regardless of input size. Linear time O(n) grows proportionally with n, while nested loops over n elements often produce quadratic O(n^2) time.',
'// O(1) - Constant time
function getFirst(arr) {
  return arr[0];
}

// O(n) - Linear time
function sumAll(arr) {
  let total = 0;
  for (const num of arr) total += num;
  return total;
}'
FROM lessons WHERE slug = 'big-o-notation';

-- Lesson 2: Arrays
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Describe how array elements are laid out contiguously in memory.' FROM lessons WHERE slug = 'arrays-contiguous-memory'
UNION ALL
SELECT id, 2, 'Compare O(1) random access with O(n) insertion and deletion in the middle.' FROM lessons WHERE slug = 'arrays-contiguous-memory';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Contiguous Memory & Indexing',
'Because elements sit side-by-side in memory, the address of index i can be computed directly as base_address + i * element_size. This gives O(1) read and write access.',
'const scores = [85, 92, 78, 95];
console.log(scores[2]); // 78 in O(1) time'
FROM lessons WHERE slug = 'arrays-contiguous-memory'
UNION ALL
SELECT id, 2, 'Shifting Elements on Insert/Delete',
'Inserting at index 0 requires shifting every existing element one slot to the right, costing O(n) operations in the worst case.',
'const items = ["A", "B", "C"];
items.unshift("START"); // Shifts A, B, C -> O(n)'
FROM lessons WHERE slug = 'arrays-contiguous-memory';

-- Lesson 3: Linked Lists
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Implement a Node class storing data and a next reference.' FROM lessons WHERE slug = 'linked-lists'
UNION ALL
SELECT id, 2, 'Insert and remove nodes at the head in O(1) time.' FROM lessons WHERE slug = 'linked-lists'
UNION ALL
SELECT id, 3, 'Contrast singly linked lists with doubly linked lists.' FROM lessons WHERE slug = 'linked-lists';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Nodes and Pointers',
'Unlike arrays, linked list nodes can live anywhere in memory. Each node holds a value and a pointer to the next node in the sequence.',
'class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}'
FROM lessons WHERE slug = 'linked-lists'
UNION ALL
SELECT id, 2, 'Prepending at the Head',
'Adding a new node at the front only updates two pointers: the new node points to the current head, and head becomes the new node.',
'function prepend(head, value) {
  const node = new Node(value);
  node.next = head;
  return node;
}'
FROM lessons WHERE slug = 'linked-lists';

-- Lesson 4: Stacks
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Explain the Last-In, First-Out (LIFO) principle.' FROM lessons WHERE slug = 'stacks-lifo'
UNION ALL
SELECT id, 2, 'Use push, pop, and peek operations to solve balanced-bracket problems.' FROM lessons WHERE slug = 'stacks-lifo';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Core Stack Operations',
'A stack restricts access to the top element only. Both push (add to top) and pop (remove from top) run in O(1) time.',
'const stack = [];
stack.push("page1");
stack.push("page2");
const top = stack.pop(); // "page2"'
FROM lessons WHERE slug = 'stacks-lifo'
UNION ALL
SELECT id, 2, 'Real-World Uses',
'Text editors use stacks for Undo/Redo, browsers use them for Back navigation, and runtimes use the call stack to track active function calls.',
NULL
FROM lessons WHERE slug = 'stacks-lifo';

-- Lesson 5: Queues
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Explain the First-In, First-Out (FIFO) principle.' FROM lessons WHERE slug = 'queues-fifo'
UNION ALL
SELECT id, 2, 'Avoid O(n) array shift overhead using pointers or circular buffers.' FROM lessons WHERE slug = 'queues-fifo';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Enqueue and Dequeue',
'Elements enter at the rear (enqueue) and leave from the front (dequeue), ensuring fair ordering like a print spooler or ticket line.',
'class Queue {
  constructor() {
    this.items = {};
    this.head = 0;
    this.tail = 0;
  }
  enqueue(val) {
    this.items[this.tail++] = val;
  }
  dequeue() {
    if (this.head === this.tail) return undefined;
    const val = this.items[this.head];
    delete this.items[this.head++];
    return val;
  }
}'
FROM lessons WHERE slug = 'queues-fifo';

-- Lesson 6: Bubble Sort
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Trace how adjacent elements bubble to their sorted positions.' FROM lessons WHERE slug = 'bubble-sort'
UNION ALL
SELECT id, 2, 'Add an early-exit swapped flag for O(n) best-case performance.' FROM lessons WHERE slug = 'bubble-sort';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Adjacent Swaps',
'Bubble Sort repeatedly steps through the list, compares adjacent pairs, and swaps them if they are in the wrong order. After each pass, the largest unsorted value settles at the end.',
'function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < arr.length - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}'
FROM lessons WHERE slug = 'bubble-sort';

-- Lesson 7: Binary Search
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Verify the sorted-input precondition required for Binary Search.' FROM lessons WHERE slug = 'binary-search'
UNION ALL
SELECT id, 2, 'Implement iterative Binary Search without integer overflow on mid calculation.' FROM lessons WHERE slug = 'binary-search';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Divide and Conquer Lookup',
'By checking the middle element of a sorted array, Binary Search eliminates half of the remaining candidates in each step, achieving O(log n) time.',
'function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}'
FROM lessons WHERE slug = 'binary-search';

-- Lesson 8: Recursion
INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
SELECT id, 1, 'Identify the base case and recursive case in any recursive function.' FROM lessons WHERE slug = 'recursion-call-stack'
UNION ALL
SELECT id, 2, 'Prevent stack overflow by ensuring progress toward the base case.' FROM lessons WHERE slug = 'recursion-call-stack';

INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
SELECT id, 1, 'Anatomy of a Recursive Function',
'Every valid recursive function needs two parts: a base case that stops the recursion, and a recursive step that moves closer to that base case.',
'function factorial(n) {
  if (n <= 1) return 1; // Base case
  return n * factorial(n - 1); // Recursive step
}'
FROM lessons WHERE slug = 'recursion-call-stack';

COMMIT;
