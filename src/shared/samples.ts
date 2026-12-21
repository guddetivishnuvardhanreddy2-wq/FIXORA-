import type { SupportedLanguage } from './types.ts';

export type SampleCategory = 'Valid Demo' | 'Syntax Error' | 'Undefined Variable' | 'Logic Bug';

export interface CodeSample {
  id: string;
  title: string;
  language: SupportedLanguage;
  category: SampleCategory;
  description: string;
  code: string;
}

export const CODE_SAMPLES: CodeSample[] = [
  {
    id: 'py-valid-basics',
    title: 'Shopping Cart Total (Valid)',
    language: 'Python',
    category: 'Valid Demo',
    description: 'Clean beginner Python program with variables, list loop, and formatted output.',
    code: `prices = [12.50, 8.00, 4.50]
total = 0

for price in prices:
    total = total + price

print("Total due:", total)`,
  },
  {
    id: 'py-syntax-bug',
    title: 'Loop & Missing Colon (Syntax Error)',
    language: 'Python',
    category: 'Syntax Error',
    description: 'Common beginner syntax mistake: missing colon after if statement and wrong indentation.',
    code: `score = 85

if score >= 80
print("Great job!")
else:
    print("Keep practicing!")`,
  },
  {
    id: 'js-undefined-var',
    title: 'Greeting Typo (Undefined Variable)',
    language: 'JavaScript',
    category: 'Undefined Variable',
    description: 'Classic undefined variable bug where a variable is used before being declared.',
    code: `function greetUser(name) {
  const greeting = "Welcome back, " + userName;
  return greeting;
}

console.log(greetUser("Maya"));`,
  },
  {
    id: 'py-logic-off-by-one',
    title: 'Countdown Loop (Logic Bug)',
    language: 'Python',
    category: 'Logic Bug',
    description: 'Runs cleanly without crashing, but the loop condition skips printing 1.',
    code: `count = 5

while count > 1:
    print("T-minus", count)
    count = count - 1

print("Liftoff!")`,
  },
  {
    id: 'java-average',
    title: 'Integer Division Trap (Java)',
    language: 'Java',
    category: 'Logic Bug',
    description: 'Dividing two integers in Java drops the decimal part unexpectedly.',
    code: `public class GradeCalc {
    public static void main(String[] args) {
        int sum = 5;
        int count = 2;
        double average = sum / count;
        System.out.println("Average: " + average);
    }
}`,
  },
  {
    id: 'cpp-loop-sum',
    title: 'Array Sum (C++)',
    language: 'C++',
    category: 'Valid Demo',
    description: 'Looping through a vector of numbers and accumulating their sum.',
    code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {3, 6, 9};
    int sum = 0;
    for (int n : nums) {
        sum += n;
    }
    cout << "Sum: " << sum << endl;
    return 0;
}`,
  },
  {
    id: 'c-pointer-intro',
    title: 'Basic Pointer Swap (C)',
    language: 'C',
    category: 'Valid Demo',
    description: 'Shows how pointers pass memory addresses to modify variables.',
    code: `#include <stdio.h>

void addTen(int *num) {
    *num = *num + 10;
}

int main() {
    int score = 15;
    addTen(&score);
    printf("Score: %d\\n", score);
    return 0;
}`,
  },
  {
    id: 'ts-interface-user',
    title: 'Typed User Badge (TypeScript)',
    language: 'TypeScript',
    category: 'Valid Demo',
    description: 'TypeScript interface with an optional property and helper function.',
    code: `interface Learner {
  name: string;
  streakDays: number;
}

function formatStreak(learner: Learner): string {
  return \`\${learner.name} has coded for \${learner.streakDays} days!\`;
}

console.log(formatStreak({ name: "Alex", streakDays: 7 }));`,
  },
  {
    id: 'html-card',
    title: 'Profile Card (HTML)',
    language: 'HTML',
    category: 'Syntax Error',
    description: 'Unclosed tag and missing alt attribute on an image.',
    code: `<section class="profile-card">
  <h2>Maya Lin</h2>
  <p>Learning web development step by step.
  <a href="/projects">View Projects</a>
</section>`,
  },
  {
    id: 'css-flex-center',
    title: 'Flexbox Centering (CSS)',
    language: 'CSS',
    category: 'Valid Demo',
    description: 'Centers an element vertically and horizontally using Flexbox.',
    code: `.card-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 240px;
  gap: 16px;
}`,
  },
  {
    id: 'php-cart-summary',
    title: 'Order Subtotal & Tax (PHP)',
    language: 'PHP',
    category: 'Valid Demo',
    description: 'Server-side PHP array loop calculating an order total with formatted output.',
    code: `<?php
$prices = [14.00, 9.50, 6.50];
$total = 0;

foreach ($prices as $price) {
    $total += $price;
}

echo "Total: $" . number_format($total, 2) . "\\n";
?>`,
  },
  {
    id: 'go-slice-sum',
    title: 'Slice Sum & Average (Go)',
    language: 'Go',
    category: 'Valid Demo',
    description: 'Idiomatic Go range loop computing the sum and float64 average of a slice.',
    code: `package main

import "fmt"

func main() {
    scores := []int{82, 91, 77}
    sum := 0
    for _, s := range scores {
        sum += s
    }
    avg := float64(sum) / float64(len(scores))
    fmt.Printf("Sum: %d, Avg: %.2f\\n", sum, avg)
}`,
  },
  {
    id: 'rust-vec-total',
    title: 'Iterator Sum & Match (Rust)',
    language: 'Rust',
    category: 'Valid Demo',
    description: 'Safe Rust ownership example summing a vector and printing a grade label.',
    code: `fn main() {
    let scores = vec![85, 92, 78];
    let total: i32 = scores.iter().sum();
    let label = match total {
        250..=300 => "Distinction",
        200..=249 => "Pass",
        _ => "Review",
    };
    println!("Total: {}, Status: {}", total, label);
}`,
  },
  {
    id: 'php-missing-dollar',
    title: 'Missing $ Variable Prefix (PHP)',
    language: 'PHP',
    category: 'Syntax Error',
    description: 'Classic PHP typo where a variable name forgets its leading dollar sign.',
    code: `<?php
$name = "Alex";
echo "Hello, " . name . "!\\n";
?>`,
  },
  {
    id: 'go-unused-var',
    title: 'Unused Local Variable (Go)',
    language: 'Go',
    category: 'Syntax Error',
    description: 'Go enforces strict cleanliness and rejects unused declared variables.',
    code: `package main

import "fmt"

func main() {
    greeting := "Welcome to Go"
    extra := 42
    fmt.Println(greeting)
}`,
  },
  {
    id: 'rust-mutability-error',
    title: 'Immutable Binding Update (Rust)',
    language: 'Rust',
    category: 'Syntax Error',
    description: 'Variables in Rust are immutable by default unless marked with mut.',
    code: `fn main() {
    let count = 1;
    count = count + 1;
    println!("Count: {}", count);
}`,
  },
];

export const CONCEPT_TOPICS = [
  'Variables & Data Types',
  'Functions',
  'Loops',
  'Conditional Statements',
  'Arrays & Lists',
  'Strings',
  'Recursion',
  'Object-Oriented Programming',
  'Classes & Objects',
  'Pointers',
  'Data Structures',
  'Algorithms',
  'Memory Management',
] as const;

export const MENTOR_STARTER_PROMPTS = [
  "Explain this like I'm five.",
  'Why is this line necessary?',
  'Can you explain this using a real-world example?',
  'What happens if I change the main variable?',
  'Why might my output look different than expected?',
] as const;
