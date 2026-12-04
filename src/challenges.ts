export const difficulties = ['Easy','Medium','Hard','Expert']
type Entry = [title: string, brief: string, inputFormat: string, outputFormat: string, constraints: string, sampleInput: string, sampleOutput: string]
const entries: Entry[] = [
  ['Sum of Two Numbers','Add two signed integers.','Two space-separated integers a and b.','Their sum.','−10⁹ ≤ a, b ≤ 10⁹.','3 5','8'],
  ['Even or Odd','Decide whether an integer is divisible by 2.','One signed integer n.','Even or Odd (case sensitive).','−10⁹ ≤ n ≤ 10⁹.','7','Odd'],
  ['Reverse a String','Reverse the character order of a word.','One lowercase ASCII word.','The reversed word.','Length 1–10⁵.','algo','ogla'],
  ['Maximum Element','Find the largest value in a nonempty array.','A single line of space-separated integers.','The maximum value.','1–10⁵ integers; absolute values ≤ 10⁹.','4 8 2','8'],
  ['Count Vowels','Count the occurrences of a, e, i, o, and u.','One lowercase ASCII word.','The number of vowels.','Length 1–10⁵.','education','5'],
  ['Palindrome','Determine whether a word reads the same in both directions.','One lowercase ASCII word.','YES for a palindrome, otherwise NO.','Length 1–10⁵.','level','YES'],
  ['Fibonacci','Compute the nth Fibonacci number with F₀ = 0 and F₁ = 1.','One integer n.','Fₙ.','0 ≤ n ≤ 45.','8','21'],
  ['Factorial','Compute n!, treating 0! as 1.','One integer n.','n!.','0 ≤ n ≤ 20.','5','120'],
  ['Remove Duplicates','Remove repeated integers, preserving the order in which values first appeared.','A line of space-separated integers.','Distinct values separated by spaces.','1–10⁵ integers with absolute values ≤ 10⁹.','2 3 2 1 3','2 3 1'],
  ['Two Sum','Find the indices of two distinct elements whose sum equals the target.','First line: target. Second line: space-separated array.','Two zero-based indices in ascending order.','2–10⁵ values; absolute values ≤ 10⁹; exactly one pair.','9\n2 7 11 15','0 1'],
  ['Binary Search','Find a target value in a sorted array of distinct integers.','First line: target. Second line: sorted array.','Zero-based index, or −1 if absent.','1–10⁵ integers with absolute values ≤ 10⁹.','7\n1 3 7 9','2'],
  ['Merge Sorted Arrays','Merge two sorted arrays, retaining duplicates.','Two lines of nondecreasing space-separated integers.','One sorted line containing every input element.','Each line contains 1–10⁵ values with absolute values ≤ 10⁹.','1 3 8\n2 3 7','1 2 3 3 7 8'],
  ['Valid Parentheses','Check that every opener has a matching closer in the right nesting order.','One string made of (), [], and {} characters.','YES if valid, otherwise NO.','Length 1–10⁵.','{[()]}','YES'],
  ['Product Except Self','Return, for every position, the product of all the other elements without using division.','One line of space-separated integers.','The result array separated by spaces.','2–10⁵ values; absolute values ≤ 30; every contiguous subarray product fits in a signed 32-bit integer and every output does too.','1 2 3 4','24 12 8 6'],
  ['Rotate Matrix','Rotate a square matrix 90 degrees clockwise.','First line: side length n. Next n lines: n integers each.','The rotated matrix, one row per line.','1 ≤ n ≤ 300; element absolute values ≤ 10⁹.','2\n1 2\n3 4','3 1\n4 2'],
  ['Longest Unique Substring','Find the length of the longest contiguous substring with no repeated characters.','One lowercase ASCII word.','The maximum length.','Length 1–10⁵.','abcabcbb','3'],
  ['Coin Change','Find the fewest coins that sum to a target. Each denomination can be used any number of times.','First line: target. Second line: positive denominations.','Minimum coin count, or −1 if impossible.','0 ≤ target ≤ 10⁴; 1–100 denominations, each ≤ 10⁴.','11\n1 2 5','3'],
  ['Connected Components','Count the connected components of an undirected graph, including isolated vertices.','First line: n m. Next m lines: endpoints u v.','The number of components.','1 ≤ n ≤ 10⁵; 0 ≤ m ≤ 2×10⁵; labels 1 through n.','5 3\n1 2\n2 3\n4 5','2'],
  ['Shortest Path','Find the least total weight from vertex 1 to vertex n in an undirected graph.','First line: n m. Next m lines: u v w.','The minimum weight, or −1 if unreachable.','1 ≤ n ≤ 10⁵; 0 ≤ m ≤ 2×10⁵; 0 ≤ w ≤ 10⁶; labels 1 through n.','4 4\n1 2 4\n2 4 2\n1 3 1\n3 4 2','3'],
  ['Edit Distance','Find the fewest insertions, deletions, and substitutions needed to transform one word into another.','Two lowercase ASCII words, one per line.','The minimum number of edits.','Each word has length 1–2000.','kitten\nsitting','3'],
  ['Longest Increasing Subsequence','Find the length of the longest strictly increasing subsequence. Its elements need not be contiguous.','One line of space-separated integers.','The maximum length.','1–2×10⁵ values with absolute values ≤ 10⁹.','10 9 2 5 3 7 101 18','4'],
  ['Knapsack','Maximize total value within a weight limit. Each item can be used at most once.','First line: item count n and capacity W. Next n lines: weight and value.','The maximum total value.','1 ≤ n ≤ 100; 0 ≤ W ≤ 10⁵; 1 ≤ weight, value ≤ 10⁵.','3 5\n2 3\n3 4\n4 5','7'],
]
export const challenges = entries.map(([title,brief,inputFormat,outputFormat,constraints,input,output], id) => ({
  id, title, brief, inputFormat, outputFormat, constraints, input, output, difficulty: Math.min(3, Math.floor(id / 6)),
}))

export const editors = [
  ['python','main.py','def solve():\n    pass\n\nif __name__ == "__main__":\n    solve()\n'],
  ['c','main.c','#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n'],
  ['cpp','main.cpp','#include <iostream>\n\nint main() {\n    return 0;\n}\n'],
  ['java','Main.java','public class Main {\n    public static void main(String[] args) {\n    }\n}\n'],
  ['javascript','main.js','function solve() {\n}\n\nsolve();\n'],
  ['csharp','Main.cs','using System;\n\nclass MainClass {\n    static void Main() {\n    }\n}\n'],
  ['php','main.php','<?php\nfunction solve() {\n}\n\nsolve();\n'],
  ['go','main.go','package main\n\nfunc main() {\n}\n'],
  ['rust','main.rs','fn main() {\n}\n'],
  ['kotlin','Main.kt','fun main() {\n}\n'],
  ['swift','main.swift','func solve() {\n}\n\nsolve()\n'],
  ['ruby','main.rb','def solve\nend\n\nsolve\n'],
]
