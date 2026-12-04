// Each row includes three fundamentals, a function call, and a text operation.
export const extraTracks = [
  ['Python','https://docs.python.org/3/tutorial/', 'print(7 // 2)\nprint(7 / 2)', 'score = 60\nprint("Pass" if score >= 60 else "Retry")', 'values = [-1, 0, 3, 3]\nprint(sum(1 for n in values if n >= 0))', 'def double(n):\n    return n * 2\n\nprint(double(4))', 'print("code".upper())'],
  ['Go','https://go.dev/tour/', 'fmt.Println(7 / 2)\nfmt.Println(float64(7) / 2)', 'score := 60\nif score >= 60 { fmt.Println("Pass") }', 'values := []int{-1, 0, 3, 3}\ncount := 0\nfor _, n := range values { if n >= 0 { count++ } }\nfmt.Println(count)', 'func double(n int) int { return n * 2 }\n// Inside main:\n// fmt.Println(double(4))', 'fmt.Println(strings.ToUpper("code")) // import "strings"'],
  ['C','https://en.cppreference.com/w/c/', 'printf("%d\\n%.1f\\n", 7 / 2, 7 / 2.0);', 'int score = 60;\nputs(score >= 60 ? "Pass" : "Retry");', 'int values[] = {-1, 0, 3, 3};\nint count = 0;\nfor (int i = 0; i < 4; ++i) { if (values[i] >= 0) ++count; }\nprintf("%d\\n", count);', 'int double_value(int n) { return n * 2; }\n// Inside main: printf("%d\\n", double_value(4));', 'char word[] = "code";\nfor (int i = 0; word[i]; ++i) word[i] = (char)toupper((unsigned char)word[i]);\nputs(word); // include <ctype.h> and <stdio.h>'],
  ['PHP','https://www.php.net/manual/en/', 'echo intdiv(7, 2), PHP_EOL, 7 / 2;', '$score = 60;\necho $score >= 60 ? "Pass" : "Retry";', '$values = [-1, 0, 3, 3];\necho count(array_filter($values, fn($n) => $n >= 0));', 'function twice(int $n): int { return $n * 2; }\necho twice(4);', 'echo strtoupper("code");'],
  ['Rust','https://doc.rust-lang.org/book/', 'println!("{}", 7 / 2);\nprintln!("{}", 7.0 / 2.0);', 'let score = 60;\nprintln!("{}", if score >= 60 { "Pass" } else { "Retry" });', 'let values = [-1, 0, 3, 3];\nprintln!("{}", values.iter().filter(|&&n| n >= 0).count());', 'fn double(n: i32) -> i32 { n * 2 }\n// Inside main: println!("{}", double(4));', 'println!("{}", "code".to_uppercase());'],
  ['TypeScript','https://www.typescriptlang.org/docs/handbook/intro.html', 'const a: number = 7;\nconsole.log(a / 2);\nconsole.log(Math.trunc(a / 2));', 'const score: number = 60;\nconsole.log(score >= 60 ? "Pass" : "Retry");', 'const values: number[] = [-1, 0, 3, 3];\nconsole.log(values.filter(n => n >= 0).length);', 'function double(n: number): number { return n * 2; }\nconsole.log(double(4));', 'const word: string = "code";\nconsole.log(word.toUpperCase());'],
  ['Lua','https://www.lua.org/manual/5.3/', 'print(7 // 2)\nprint(7 / 2)', 'local score = 60\nprint(score >= 60 and "Pass" or "Retry")', 'local count = 0\nfor _, n in ipairs({-1, 0, 3, 3}) do\n  if n >= 0 then count = count + 1 end\nend\nprint(count)', 'local function double(n) return n * 2 end\nprint(double(4))', 'print(string.upper("code"))'],
] as const

export const extensionExamples = [
  ['static int twice(int n) { return n * 2; }\n// Inside main: System.out.println(twice(4));', 'System.out.println("code".toUpperCase(java.util.Locale.ROOT));'],
  ['function twice(n) { return n * 2; }\nconsole.log(twice(4));', 'console.log("code".toUpperCase());'],
  ['int Twice(int n) => n * 2;\nConsole.WriteLine(Twice(4));', 'Console.WriteLine("code".ToUpperInvariant());'],
  ['fun twice(n: Int): Int = n * 2\nprintln(twice(4))', 'println("code".uppercase())'],
  ['func twice(_ n: Int) -> Int { n * 2 }\nprint(twice(4))', 'print("code".uppercased())'],
  ['def twice(n)\n  n * 2\nend\nputs twice(4)', 'puts "code".upcase'],
  ['int twice(int n) { return n * 2; }\n// Inside main: std::cout << twice(4);', 'std::string word = "code";\nfor (auto& c : word) c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));\nstd::cout << word; // include <string>, <cctype>, <iostream>'],
] as const
