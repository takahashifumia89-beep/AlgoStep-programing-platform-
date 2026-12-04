export const langs = ['Python','C','C++','Java','JavaScript','C#','PHP','Go','Rust','Kotlin','Swift','Ruby']
export const topics = ['Variables','Conditions','Loops','Arrays','Functions','Recursion','Sorting','Searching','Graphs','Dynamic programming']
export const levels = ['Beginner','Elementary','Intermediate','Advanced']
export const levelFor = [0,0,0,1,1,2,2,2,3,3]
// Theory, example, exercise, question, options, and the index of the correct option.
export const lessons: [string,string,string,string,string[],number][] = [
  ['A variable gives a value a name. Assigning a new value replaces the old value; it does not change earlier calculations.', 'score ← 12\nscore ← score + 3\nprint(score)  → 15', 'Start with a balance of 20. Subtract 7, then add 4. Trace both updates.', 'What is the final balance?', ['13','17','31'], 1],
  ['A condition evaluates to true or false. An if/else branches once per evaluation. At a boundary, check whether the comparison includes equality.', 'if score ≥ 10:\n  print("Pass")\nelse:\n  print("Try again")', 'Trace the example for scores 9, 10, and 11.', 'Which score takes the else branch?', ['9','10','11'], 0],
  ['A loop repeats its body. An accumulator starts with an initial value and updates on each iteration.', 'total ← 0\nfor x in [2, 4, 6]:\n  total ← total + x', 'Trace the total after each iteration with the list [5, 1, 3].', 'Which sequence gives the three running totals?', ['5, 1, 3','0, 5, 6','5, 6, 9'], 2],
  ['Arrays store ordered values. In zero-indexed languages, the first element has index 0 and a list of length n ends at n − 1.', 'scores ← [4, 2, 9]\nscores[1] ← 7\nprint(scores)  → [4, 7, 9]', 'Write a trace that changes the last element without touching the first two.', 'What index holds the last element?', ['1','2','3'], 1],
  ['A function packages an operation behind a name. Parameters take input values; return sends a result back to its caller.', 'double(x):\n  return x × 2\nresult ← double(4) + 1', 'Change the example so it doubles the sum of 4 and 1 instead.', 'What should the new result be?', ['9','10','12'], 1],
  ['Recursion solves a problem by calling the same operation on a smaller input. A base case returns without another call.', 'factorial(n):\n  if n ≤ 1: return 1\n  return n × factorial(n − 1)', 'List each call made while evaluating factorial(4).', 'How many calls are made, including factorial(4)?', ['3','4','5'], 1],
  ['Sorting puts values in order. Bubble sort compares neighbors, swapping them if needed. After one complete left-to-right pass, the largest value is last.', '[4, 2, 9, 1]\ncompare 4 and 2 → [2, 4, 9, 1]\ncompare 4 and 9 → unchanged\ncompare 9 and 1 → [2, 4, 1, 9]', 'Make one pass over [5, 3, 2] from left to right.', 'What does the array look like after that pass?', ['[3, 2, 5]','[2, 3, 5]','[3, 5, 2]'], 0],
  ['Binary search needs sorted data. Compare the target with the midpoint, then discard the half that cannot contain it.', 'items ← [2, 4, 6, 8, 10]\ntarget ← 8\nmidpoint → 6; search the right half', 'Run binary search for 2 on the same list. Write down the candidate interval after the first comparison.', 'Which values remain after the first comparison?', ['[6, 8, 10]','[2, 4, 6]','[2, 4]'], 2],
  ['Graphs consist of vertices and edges. Breadth-first search uses a queue to visit vertices in increasing distance from the start.', 'A connects to B and C; B connects to D.\nBFS from A → A, B, C, D', 'Add a direct edge from A to D. Compare the old and new distance from A to D.', 'What is the shortest distance from A to D now?', ['1 edge','2 edges','3 edges'], 0],
  ['Dynamic programming stores the answers to overlapping subproblems. A recurrence expresses each new answer using smaller results.', 'fib[0] ← 0\nfib[1] ← 1\nfib[i] ← fib[i − 1] + fib[i − 2]', 'Fill the table through fib[6] without using recursion.', 'What is fib[6]?', ['5','8','13'], 1],
]

export const variableExamples = [
  'score = 12\nscore += 3\nprint(score)',
  'int score = 12;\nscore += 3;\nprintf("%d\\n", score);',
  'int score = 12;\nscore += 3;\nstd::cout << score << "\\n";',
  'int score = 12;\nscore += 3;\nSystem.out.println(score);',
  'let score = 12;\nscore += 3;\nconsole.log(score);',
  'int score = 12;\nscore += 3;\nConsole.WriteLine(score);',
  '$score = 12;\n$score += 3;\necho $score;',
  'score := 12\nscore += 3\nfmt.Println(score)',
  'let mut score = 12;\nscore += 3;\nprintln!("{score}");',
  'var score = 12\nscore += 3\nprintln(score)',
  'var score = 12\nscore += 3\nprint(score)',
  'score = 12\nscore += 3\nputs score',
]
