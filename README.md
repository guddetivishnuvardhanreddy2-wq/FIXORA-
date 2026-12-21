# FIXORA — AI Coding Assistant

AI-powered code studio supporting **11 programming languages**, a **collapsible side taskbar**, **secure sandboxed execution**, **expected vs actual output comparison**, **test case runner**, **code optimization**, **enhanced debugging**, **visual code execution**, **concept tutor**, and **AI coding mentor**.

## Supported Languages (11)

| Language | Extension | Syntax & AI Tools | Execution Runtime |
| --- | --- | --- | --- |
| Python | `.py` | Full | `python3 -I -u` |
| Java | `.java` | Full | `javac` + `java` (if JDK installed) |
| C | `.c` | Full | `gcc` (if installed) |
| C++ | `.cpp` | Full | `g++ -std=c++17` (if installed) |
| JavaScript | `.js` | Full | `node` |
| TypeScript | `.ts` | Full | `tsx` |
| HTML | `.html` | Full | Browser markup (AI + Visual trace only) |
| CSS | `.css` | Full | Browser stylesheet (AI + Visual trace only) |
| PHP | `.php` | Full | `php` (if PHP CLI installed) |
| Go | `.go` | Full | `go run` (if Go installed) |
| Rust | `.rs` | Full | `rustc` (if Rust toolchain installed) |

> **Honest runtime detection:** FIXORA checks which compilers/interpreters are installed via `GET /api/runtimes`. If a runtime (for example `javac`, `php`, `go`, or `rustc`) is not installed on the server, execution views display a clear unsupported-runtime message while all AI tools (Explain, Debug, Correct, Optimize, Concept Tutor, Mentor, Visual Execution) remain available. Output is never simulated.

## Navigation & Features

The minimal top navigation bar (`Home`, `Features`, `How It Works`, `About`, plus `Admin` for authorized accounts) keeps the workspace full-width across desktop and mobile:

- **Hero & Interactive Preview** — Quick entry into the coding studio
- **11-Language Selector** — Pick any language with icons and honest live runtime badges
- **Live AI Workbench** — `Explain`, `Debug`, `Fix`, `Optimize`, `Tutor`, and `Mentor` tabs
- **Visual Code Execution** — Step-by-step trace playback with variable inspection
- **Execution Verification** — `Expected vs Actual Output` diff and `Test Case Runner`
- **Cloud Saved Snippets & Recent History** — Firestore sync for signed-in users and local browser history

## API Routes

- `GET /api/health` — Server status, configured Gemini key state, and supported languages list
- `GET /api/runtimes` — Live detection of installed local compilers/interpreters
- `POST /api/explain` — Line-by-line explanation & walkthrough
- `POST /api/debug` — Full-context syntax, logic, runtime, and performance debugging
- `POST /api/fix` — Beginner or Smart code correction
- `POST /api/optimize` — Time/space complexity and clarity optimization
- `POST /api/visualize` — Step-by-step AI visual execution trace
- `POST /api/concept` — Tailored concept tutor lesson
- `POST /api/chat` — Conversational AI coding mentor
- `POST /api/execute` — Sandboxed code execution (timeout + memory + output caps)
- `POST /api/compare` — Execute code and diff expected vs actual stdout line by line
- `POST /api/testcases` — Execute code against up to 8 stdin/expected-output test cases

## Security Safeguards for Sandboxed Execution

- Commands execute directly without a shell (`shell: false`) inside a freshly created isolated temp directory that is removed after every run.
- Environment variables are stripped before spawning child processes so `GEMINI_API_KEY` and server secrets are never exposed to user code.
- Hard compile (`12s`) and runtime (`5s`) timeouts kill runaway process groups, and `stdout`/`stderr` are capped at `64KB`.
- Gemini API keys live strictly on the server via `.env` (`GEMINI_API_KEY`).

## Running in VS Code (Step by Step)

### Prerequisites
- **Node.js 20+** (Node.js 22+ recommended)
- A **Google Gemini API key** from Google AI Studio
- Optional local compilers/interpreters for running every language natively:
  - Python 3 (`python3`)
  - GCC (`gcc`) & G++ (`g++`)
  - OpenJDK 17+ (`javac`, `java`)
  - PHP CLI 8.1+ (`php`)
  - Go 1.21+ (`go`)
  - Rust (`rustc` via `rustup`)

### 1. Open the project & install dependencies
Open the project folder in **VS Code**, open the integrated terminal (`Ctrl+\`` / `Cmd+\``), and run:
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Gemini API key:
```env
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
PORT=3000
```

### 3. Start the dev server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser. Both the React frontend and Express backend run together on port `3000`.

### 4. Run unit tests, type checks, and build
```bash
npx tsx --test src/shared/*.test.ts firestore.rules.test.ts
npm run lint
npm run build
```

### 5. Production start
```bash
NODE_ENV=production npm start
```
