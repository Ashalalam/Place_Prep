import { Difficulty } from '../types';

export interface PrepInstaTemplate {
  name: string;
  topic: string;
  difficulty: Difficulty;
  sourceCollection: 'PrepInsta Top 100' | 'PrepInsta Top 150';
  sourceUrl: string;
}

export const PREPINSTA_BANK: PrepInstaTemplate[] = [
  // PrepInsta Top 100
  {
    name: 'Positive or Negative Number',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Prime Number Check & Range',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Armstrong Number Check',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Palindrome Number & String',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Fibonacci Series up to Nth Term',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'HCF and LCM of Two Numbers',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Strong Number & Perfect Number',
    topic: 'Number programs',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Second Smallest & Largest Element in Array',
    topic: 'Arrays',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Reverse an Array In-Place',
    topic: 'Arrays',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Frequency of Elements in an Array',
    topic: 'Frequency counting',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Sort First Half Ascending & Second Half Descending',
    topic: 'Sorting',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Remove Duplicate Elements from Array',
    topic: 'HashMaps',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Check if Two Strings are Anagrams',
    topic: 'Strings',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Toggle Each Character in a String',
    topic: 'Strings',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  {
    name: 'Count Frequency of Characters in String',
    topic: 'Frequency counting',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 100',
    sourceUrl: 'https://prepinsta.com/top-100-codes/',
  },
  // PrepInsta Top 150
  {
    name: 'Two Sum using HashMap',
    topic: 'HashMaps',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Move All Zeroes to End (Two Pointers)',
    topic: 'Two pointers',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Kadane’s Algorithm — Maximum Subarray Sum',
    topic: 'Arrays',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Rotate Array by K Positions',
    topic: 'Arrays',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Binary Search in Sorted & Rotated Array',
    topic: 'Searching',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Valid Parentheses Using Stack',
    topic: 'Stack',
    difficulty: 'Easy',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Next Greater Element',
    topic: 'Stack',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Implement Queue using Two Stacks',
    topic: 'Queue',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Longest Substring Without Repeating Characters',
    topic: 'Two pointers',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
  {
    name: 'Generate All Permutations / Subsets (Recursion)',
    topic: 'Recursion',
    difficulty: 'Medium',
    sourceCollection: 'PrepInsta Top 150',
    sourceUrl: 'https://prepinsta.com/interview-preparation/',
  },
];
