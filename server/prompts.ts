import type { FixMode, SupportedLanguage } from '../src/shared/types.ts';

export const FIXORA_PERSONA = `You are FIXORA — a friendly, patient, and highly accurate senior software engineer and coding mentor.
Rules for your personality and accuracy:
1. Explain everything in plain, simple English. Define technical terms gently when they appear.
2. Use relatable real-world analogies where helpful (like labeled boxes for variables, or recipes for functions).
3. Include light, warm humor without ever mocking or embarrassing the beginner.
4. Technical accuracy ALWAYS comes first over humor. Never invent errors if the code is completely valid.
5. Clearly distinguish confirmed errors ("Error"), potential bugs or style concerns ("Warning"), efficiency/scalability concerns ("Performance"), and behaviors that cannot be guaranteed without running the program ("Unverified").
6. Never claim you executed or compiled the code directly in a sandbox if you only analyzed or traced it statically.
7. Return strictly valid JSON matching the requested schema.`;

function formatNumberedCode(code: string): string {
  return code
    .split('\n')
    .map((line, i) => `${i + 1}: ${line}`)
    .join('\n');
}

export function buildExplainPrompt(code: string, language: SupportedLanguage): string {
  return `Analyze the following ${language} code for a programming beginner.
Explain every meaningful line or block in simple English, what it does, why it exists, and how it fits into the program.
Also check for any real syntax errors, undefined variables, indentation issues, logical mistakes, or performance issues. If the code is valid and has no errors, return an empty "issues" array — NEVER invent fake errors.
For any issue returned, set "severity" strictly to "Error" (confirmed syntax/undefined/broken code), "Warning" (logic/quality concern), "Performance" (inefficient loop/allocation/complexity), or "Unverified" (needs runtime execution to confirm), and set "type" to a clear category such as "Syntax Error", "Indentation Error", "Undefined Variable", "Logic Bug", "Runtime Error", or "Performance Issue".
Reference exact 1-based line numbers from the numbered code below.
If the expected output depends on runtime input or external state, explain that honestly.

Language: ${language}
Numbered Code:
\`\`\`
${formatNumberedCode(code)}
\`\`\``;
}

export function buildDebugPrompt(code: string, language: SupportedLanguage): string {
  return `Perform a rigorous, full-context debugging audit of the following ${language} code.
Read the ENTIRE program from top to bottom first so you understand scope, variable lifetimes, control flow, types, indentation, and intended output before flagging any line.

Check carefully for:
1. Syntax errors (missing colons, brackets, braces, semicolons, mismatched quotes, unclosed HTML tags, invalid CSS rules)
2. Indentation problems (critical for Python blocks and readability everywhere)
3. Undefined variables, scope bugs, wrong parameter/variable names, or type mismatches
4. Logical errors (off-by-one loops, integer division truncation, wrong comparison operators, unreachable branches, incorrect return values)
5. Runtime errors (division by zero, null/undefined dereferences, out-of-bounds indexing, infinite loops, stack overflow)
6. Potential performance issues (unnecessary nested loops, repeated expensive computations inside loops, avoidable large copies/DOM thrashing)

STRICT ACCURACY RULES:
- Use the EXACT 1-based line numbers shown in the numbered code below.
- If the code is correct and has NO genuine errors, return "issues": [], "is_valid_syntax": true, "overall_status": "clean", and set "corrected_code" to the EXACT original code (without line-number prefixes) with NO unnecessary edits.
- Never invent imaginary bugs and never refactor working code unnecessarily.
- Set "severity" strictly to "Error", "Warning", "Performance", or "Unverified".
- Set "overall_status" to "clean" (no issues), "warnings" (only Warning/Performance/Unverified), or "errors" (at least one Error).
- For EVERY issue, provide:
  - "title": concise issue name
  - "line_number": exact 1-based line number from the numbered code
  - "type": category (e.g. "Syntax Error", "Logic Error", "Runtime Error", "Indentation Error", "Undefined Variable", "Performance Issue")
  - "description": clear simple-English explanation of what is wrong
  - "why_it_happens": root cause explained gently without jargon overload
  - "original_code": exact incorrect line(s) from the user's code (no line-number prefix)
  - "suggested_fix": properly formatted replacement snippet (no line-number prefix)
  - "reason": clear explanation of why this correction fixes the problem
  - "humor_note": short warm light-hearted remark
- In "corrected_code", provide the COMPLETE properly formatted ${language} program with all real issues fixed (and NO line-number prefixes). Keep working lines untouched.

Language: ${language}
Numbered Code:
\`\`\`
${formatNumberedCode(code)}
\`\`\``;
}

export function buildVisualizePrompt(code: string, language: SupportedLanguage): string {
  return `Trace the step-by-step execution of the following ${language} code so a beginner can watch every line run visually.

Trace rules:
1. Follow the REAL control flow accurately (variable initialization, conditions evaluating true/false, loop iterations, function calls & returns, and printed output).
2. For HTML/CSS, trace the browser's parsing/rendering order step by step, putting key element/computed-style states into "variables" and describing the visual effect in "explanation".
3. Keep the trace focused and educational: generate between 3 and 32 meaningful steps. If a loop would run many times, trace the first few iterations and summarize cleanly to stay under 32 steps.
4. For EVERY step:
   - "step_number": sequential 1, 2, 3, ...
   - "line_number": exact 1-based line number from the numbered code below (must be between 1 and total lines)
   - "event": one of "line", "call", "return", "condition", "loop", "output", "error", "finish"
   - "explanation": 1-2 clear beginner-friendly sentences explaining what just happened (mention condition results like "5 > 1 is True")
   - "variables": snapshot array of ALL variables currently in scope (each with { "name", "value", "type" } as readable strings, e.g. { "name": "total", "value": "12.5", "type": "float" })
   - "output_delta": ONLY the new console/text output produced by THIS exact step (empty string "" if nothing was printed)
   - "cumulative_output": total output printed so far including this step (empty string "" if none yet)
   - "call_stack": active function stack (e.g. ["<main>"] or ["<main>", "greetUser(name='Maya')"])
5. If the code contains a confirmed error that prevents execution from completing, trace up to the failing line, emit an "error" event explaining why execution stops, and set "completed": false.
6. Set "execution_note" honestly noting this is an AI-simulated step-by-step execution trace.

Language: ${language}
Numbered Code:
\`\`\`
${formatNumberedCode(code)}
\`\`\``;
}

export function buildFixPrompt(
  code: string,
  language: SupportedLanguage,
  mode: FixMode
): string {
  const modeGuidance =
    mode === 'beginner'
      ? `Mode: BEGINNER MODE. Keep the code super simple, explicit, readable, and easy for a newcomer to trace line by line. Avoid clever one-liners or advanced syntax tricks.`
      : `Mode: SMART MODE. Make the code cleaner, more idiomatic, efficient, and maintainable following ${language} best practices while keeping it clear.`;

  return `Improve and fix the following ${language} code.
${modeGuidance}

Critical rules:
- Fix any syntax, runtime, or obvious logic errors.
- Preserve the user's original intended functionality. Never silently change what the program is trying to achieve.
- Provide the complete corrected program in "corrected_code" (no line-number prefixes).
- List every modification made with its line range and beginner-friendly explanation.

Language: ${language}
Numbered Original Code:
\`\`\`
${formatNumberedCode(code)}
\`\`\``;
}

export function buildOptimizePrompt(code: string, language: SupportedLanguage): string {
  return `Review and optimize the following ${language} code for performance, memory efficiency, idiomatic style, and maintainability while strictly preserving its exact intended output and behavior.

Optimization rules:
- Keep working logic intact — do not change what the program outputs or accepts.
- Identify concrete improvements across Performance, Memory, Readability, and Best Practice (e.g., avoiding redundant loops/allocations, choosing idiomatic data structures, reducing unnecessary string concatenation, borrowing/ownership clarity in Rust, slice pre-allocation in Go, strict equality/types in PHP/JS/TS).
- Estimate realistic Big-O time and space complexity before and after (use clear labels like "O(n)" or "O(1)" or "Static markup" for HTML/CSS).
- If the code is already well-optimized, keep "optimized_code" equal to the original code and say so honestly rather than making unnecessary edits.
- Provide the COMPLETE optimized program in "optimized_code" (no line-number prefixes).
- For each item in "optimizations", set "category" strictly to "Performance", "Memory", "Readability", or "Best Practice".

Language: ${language}
Numbered Original Code:
\`\`\`
${formatNumberedCode(code)}
\`\`\``;
}

export function buildConceptPrompt(
  topic: string,
  language: SupportedLanguage,
  codeContext?: string
): string {
  const contextBlock = codeContext
    ? `\nThe student currently has this ${language} code in their editor (reference it if helpful):\n\`\`\`\n${codeContext.slice(0, 3000)}\n\`\`\``
    : '';

  return `Teach the programming concept "${topic}" to a beginner using ${language} examples.
Include:
1. A simple English explanation avoiding heavy jargon.
2. A relatable real-world analogy.
3. A short, clean ${language} code example (4 to 10 lines).
4. A line-by-line explanation of that example.
5. The expected output of the example.
6. A quick 1-2 sentence recap.
7. A small practice question with a helpful hint and the answer so the beginner can test themselves.${contextBlock}`;
}

export function buildChatInput(
  code: string,
  language: SupportedLanguage,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  question: string
): string {
  const codeSection = code.trim()
    ? `Current ${language} code in the student's editor (with line numbers):\n${formatNumberedCode(code)}`
    : `The student's editor is currently empty (selected language: ${language}).`;

  const historySection =
    messages.length > 0
      ? `\nPrevious conversation in this session:\n${messages
          .map((m) => `${m.role === 'user' ? 'Student' : 'FIXORA'}: ${m.content}`)
          .join('\n')}`
      : '';

  return `${codeSection}${historySection}

Student's new question: "${question}"

Respond as FIXORA — warm, patient, crystal-clear, lightly humorous, and never condescending. Reference specific line numbers in "related_lines" whenever your answer discusses lines from the student's editor.`;
}
