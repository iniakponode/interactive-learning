export interface CppRunResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  ok: boolean;
  returnValue?: unknown;
}

export interface CppGraderTestCase {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  /** C++ or JS-evaluable assertion expression run against the student's compiled symbols + stdout */
  testScript: string;
}

export interface CppGraderTestResult {
  id: string;
  label: string;
  hidden?: boolean;
  weight: number;
  passed: boolean;
  detail: string;
}

export interface CppGraderPayload {
  tests: CppGraderTestResult[];
  earnedWeight: number;
  totalWeight: number;
  scorePct: number;
  stdout: string;
}

/**
 * Lesson-aligned C++17 Syntax Validator (COS 201 Weeks 1–14).
 * Catches real C++17 syntax errors that JavaScript's permissive transpilation (ASI,
 * untyped expressions, etc.) would otherwise silently accept, reporting exact line numbers.
 */
export function validateCpp17Syntax(rawCode: string): string | null {
  let inLineComment = false;
  let inBlockComment = false;
  let blockCommentStartLine = 1;
  let inStr: string | null = null;
  let strStartLine = 1;
  let braceDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  let lineNo = 1;

  // Build a comment-stripped, string-masked copy with identical line numbers
  let masked = '';

  for (let i = 0; i < rawCode.length; i++) {
    const ch = rawCode[i];
    const next = rawCode[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        lineNo++;
        masked += '\n';
      }
      continue;
    }
    if (inBlockComment) {
      if (ch === '\n') {
        lineNo++;
        masked += '\n';
      } else if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
        masked += ' ';
      }
      continue;
    }
    if (inStr) {
      if (ch === '\\') {
        if (next === '\n') {
          lineNo++;
          masked += '\n';
        }
        i++;
        continue;
      }
      if (ch === '\n') {
        return `Line ${strStartLine}: Syntax Error: unterminated ${inStr === '"' ? 'string' : 'character'} literal.`;
      }
      if (ch === inStr) {
        inStr = null;
        masked += ch;
      } else {
        masked += ' ';
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      blockCommentStartLine = lineNo;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (ch === "'" && next === "'") {
        return `Line ${lineNo}: Syntax Error: empty character literal ''.`;
      }
      inStr = ch;
      strStartLine = lineNo;
      masked += ch;
      continue;
    }

    if (ch === '{') braceDepth++;
    else if (ch === '}') {
      braceDepth--;
      if (braceDepth < 0) return `Line ${lineNo}: Syntax Error: unexpected '}' with no matching '{'.`;
    } else if (ch === '(') parenDepth++;
    else if (ch === ')') {
      parenDepth--;
      if (parenDepth < 0) return `Line ${lineNo}: Syntax Error: unexpected ')' with no matching '('.`;
    } else if (ch === '[') bracketDepth++;
    else if (ch === ']') {
      bracketDepth--;
      if (bracketDepth < 0) return `Line ${lineNo}: Syntax Error: unexpected ']' with no matching '['.`;
    }

    if (ch === '\n') lineNo++;
    masked += ch;
  }

  if (inBlockComment) {
    return `Line ${blockCommentStartLine}: Syntax Error: unterminated block comment '/*' (missing '*/').`;
  }
  if (inStr) {
    return `Line ${strStartLine}: Syntax Error: unterminated ${inStr === '"' ? 'string' : 'character'} literal.`;
  }
  if (braceDepth !== 0) return "Syntax Error: unclosed '{' — check your function or block braces.";
  if (parenDepth !== 0) return "Syntax Error: unclosed '(' — check your parentheses.";
  if (bracketDepth !== 0) return "Syntax Error: unclosed '[' — check your array or index brackets.";

  const hasUsingStd = /\busing\s+namespace\s+std\s*;/.test(masked);
  const lines = masked.split('\n');

  // Track class/struct/enum definitions to ensure they end with '};'
  const typeBlockBraceStack: Array<{ kind: string; line: number; depth: number }> = [];
  let runningDepth = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const ln = idx + 1;
    const trimmed = lines[idx].trim();
    if (!trimmed) continue;

    // 1. Preprocessor directives (Week 1)
    if (trimmed.startsWith('#')) {
      if (/^#\s*include\b/.test(trimmed)) {
        if (!/^#\s*include\s*(?:<[^<>]+>|"[^"]+")\s*$/.test(trimmed)) {
          return `Line ${ln}: Syntax Error: malformed #include directive — use '#include <iostream>' or '#include "header.h"'.`;
        }
      }
      continue;
    }

    // 2. using namespace std without semicolon (Week 1)
    if (/^using\s+namespace\s+\w+\s*$/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected ';' after 'using namespace ...'.`;
    }

    // 3. Invalid JS / Python operators accidentally used in C++17 (Weeks 3–5)
    if (/===|!==/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: C++17 uses '==' and '!=' (not JavaScript '===' / '!==').`;
    }
    if (/\*\*/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: C++17 has no '**' power operator — use 'std::pow(a, b)' from <cmath>.`;
    }

    // 4. Reversed stream operators (Weeks 1, 4)
    if (/\b(?:std::)?(?:cout|cerr)\s*>>/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: use '<<' (insertion) with cout/cerr, not '>>'.`;
    }
    if (/\b(?:std::)?cin\s*<</.test(trimmed)) {
      return `Line ${ln}: Syntax Error: use '>>' (extraction) with cin, not '<<'.`;
    }
    if (/\b(?:std::)?(?:cout|cerr)\s*<<\s*;/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected expression after '<<' before ';'.`;
    }

    // 5. Unqualified std::cout / cin / cerr / endl without 'using namespace std;' (Weeks 1, 4)
    if (!hasUsingStd) {
      const bareStdMatch = trimmed.match(/(?<!std::)(?<!\.)(?<!->)\b(cout|cin|cerr|endl)\b/);
      if (bareStdMatch) {
        const sym = bareStdMatch[1];
        return `Line ${ln}: Syntax Error: '${sym}' was not declared in this scope — use 'std::${sym}' or add 'using namespace std;'.`;
      }
    }

    // 6. Control-flow syntax errors (Weeks 5–6): missing parens or Python colons
    if (/^(?:else\s+)?if\s+(?!\()/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected '(' after 'if' — C++ requires 'if (condition)'.`;
    }
    if (/^while\s+(?!\()/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected '(' after 'while' — C++ requires 'while (condition)'.`;
    }
    if (/^for\s+(?!\()/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected '(' after 'for' — C++ requires 'for (...)'.`;
    }
    if (/^switch\s+(?!\()/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected '(' after 'switch' — C++ requires 'switch (expr)'.`;
    }
    if (/^(?:(?:else\s+)?if|while|for|switch)\s*\([^)]*\)\s*:/.test(trimmed) || /^else\s*:/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: unexpected ':' — C++ uses '{ ... }' blocks, not Python colons.`;
    }
    if (/^int\s+main\s*\{/.test(trimmed)) {
      return `Line ${ln}: Syntax Error: expected '()' after 'main' — write 'int main() {'.`;
    }
    // Classic beginner error: commas instead of semicolons in for-loop header
    const forHeader = trimmed.match(/^for\s*\(([^)]*)\)/);
    if (forHeader) {
      const inside = forHeader[1];
      if (!inside.includes(':') && !inside.includes(';') && (inside.match(/,/g) || []).length >= 2) {
        return `Line ${ln}: Syntax Error: 'for' loop header requires semicolons ';' (e.g., 'for (int i = 0; i < n; ++i)'), not commas.`;
      }
    }

    // 7. Track class/struct/enum blocks requiring trailing '};' (Weeks 11, 13)
    const typeDecl = trimmed.match(/^(class|struct|enum(?:\s+class)?)\s+\w+/);
    if (typeDecl && !trimmed.endsWith(';')) {
      typeBlockBraceStack.push({ kind: typeDecl[1], line: ln, depth: runningDepth + 1 });
    }

    const openCount = (trimmed.match(/\{/g) || []).length;
    const closeCount = (trimmed.match(/\}/g) || []).length;
    const depthBefore = runningDepth;
    runningDepth += openCount - closeCount;

    if (closeCount > 0 && typeBlockBraceStack.length > 0) {
      const top = typeBlockBraceStack[typeBlockBraceStack.length - 1];
      if (depthBefore >= top.depth && runningDepth < top.depth) {
        typeBlockBraceStack.pop();
        if (!/\}\s*;\s*$/.test(trimmed)) {
          return `Line ${ln}: Syntax Error: expected ';' after closing '}' of ${top.kind} definition (started on line ${top.line}).`;
        }
      }
    }

    // 8. Missing semicolon check on complete C++ statements (Weeks 1–14)
    const nextTrimmed = (() => {
      for (let j = idx + 1; j < lines.length; j++) {
        const nt = lines[j].trim();
        if (nt && !nt.startsWith('#')) return nt;
      }
      return '';
    })();

    const endsWithExemptToken =
      /[;{}]$/.test(trimmed) ||
      /^(?:public|private|protected)\s*:$/.test(trimmed) ||
      /^case\b.*:$/.test(trimmed) ||
      /^default\s*:$/.test(trimmed) ||
      /^(?:else|try|do)$/.test(trimmed) ||
      /^(?:(?:else\s+)?if|for|while|switch|catch)\s*\([^)]*\)$/.test(trimmed) ||
      /^(?:class|struct|enum(?:\s+class)?)\s+\w+/.test(trimmed) ||
      /[,+\-*/%&|^?:=([]$/.test(trimmed) ||
      /(?:<<|>>|&&|\|\||->)$/.test(trimmed) ||
      // Function signature spanning line before '{' on next line
      (/^[\w:<>&*\s]+\s+\w+\s*\([^;]*\)\s*(?:const|override)?$/.test(trimmed) && nextTrimmed.startsWith('{')) ||
      // Multi-line constructor initializer list (e.g. `: x(x), y(y)`)
      /^:\s*\w+\s*\(/.test(trimmed) ||
      // Next line continues the current expression/chain
      /^(?:\{|<<|>>|\.|->|\?|:|&&|\|\||\))/.test(nextTrimmed);

    if (!endsWithExemptToken) {
      // Check if this line is a recognizable C++ statement that MUST end with ';'
      const looksLikeStatement =
        /^(?:return|break|continue|throw|delete|using)\b/.test(trimmed) ||
        /^(?:const|constexpr)?\s*(?:unsigned\s+)?(?:int|long\s+long|long|double|float|char|bool|auto|size_t|(?:std::)?string|(?:std::)?vector\s*<[^>]+>|(?:std::)?array\s*<[^>]+>|(?:std::)?ifstream|(?:std::)?ofstream)\b/.test(trimmed) ||
        /^(?:std::)?(?:cout|cerr|cin)\b/.test(trimmed) ||
        /^[A-Za-z_]\w*(?:\s*(?:\.|->)\s*\w+|\s*\[[^\]]*\])*\s*(?:\+\+|--|\+=|-=|\*=|\/=|%=|=|\()/.test(trimmed) ||
        /^(?:\+\+|--)\s*[A-Za-z_]\w*/.test(trimmed);

      if (looksLikeStatement) {
        return `Line ${ln}: Syntax Error: expected ';' at end of statement.`;
      }
    }
  }

  return null;
}

/**
 * Lightweight, 100% Offline In-Browser C++17 Transpiler & Execution Sandbox.
 * Designed for COS 201 — Computer Programming I (C++17) so students on phones
 * in low-connectivity environments can compile, trace, and auto-grade C++17
 * instantaneously (<5 ms) with zero external WASM downloads.
 */
export function transpileCpp17ToJs(rawCode: string): { js: string; error?: string } {
  // 1. Run lesson-aligned C++17 syntax validation before transpiling
  const syntaxError = validateCpp17Syntax(rawCode);
  if (syntaxError) {
    return { js: '', error: syntaxError };
  }

  let code = rawCode;

  // Strip preprocessor directives (#include, #pragma, #define simple constants)
  code = code.replace(/^\s*#\s*include\s*[<"][^>"]+[>"].*$/gm, '');
  code = code.replace(/^\s*#\s*pragma.*$/gm, '');
  code = code.replace(/^\s*using\s+namespace\s+std\s*;/gm, '');

  // Normalize std:: prefix on common identifiers
  code = code.replace(/\bstd::(cout|cerr|cin|endl|fixed|setprecision|string|vector|array|getline|to_string|sort|reverse|min|max|swap|sqrt|pow|abs|fabs|floor|ceil|round|tolower|toupper|isalpha|isdigit|isspace|ifstream|ofstream|fstream|invalid_argument|runtime_error|out_of_range|exception)\b/g, '$1');

  // static_cast<T>(expr)
  code = code.replace(/\bstatic_cast\s*<\s*(?:double|float)\s*>\s*\(/g, 'Number(');
  code = code.replace(/\bstatic_cast\s*<\s*(?:int|long\s+long|long|size_t)\s*>\s*\(/g, 'Math.trunc(Number(');
  // Close extra paren for int static_cast via balanced helper
  code = fixNestedMathTrunc(code);
  code = code.replace(/\bstatic_cast\s*<\s*char\s*>\s*\(/g, 'String.fromCharCode(');
  code = code.replace(/\bstatic_cast\s*<\s*bool\s*>\s*\(/g, 'Boolean(');

  // Convert enum class Name { A, B, C };
  code = code.replace(/\benum\s+class\s+(\w+)\s*\{([^}]*)\}\s*;/g, (_m, name, body) => {
    const items = body
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)
      .map((item: string, idx: number) => {
        const parts = item.split('=').map((p: string) => p.trim());
        return `${parts[0]}: ${parts[1] ?? idx}`;
      })
      .join(', ');
    return `const ${name} = Object.freeze({ ${items} });`;
  });

  // Convert C++ struct / class definitions into JS classes
  code = convertCppClasses(code);

  // Convert range-based for loops: for (const auto& x : vec) / for (int x : arr)
  code = code.replace(
    /\bfor\s*\(\s*(?:const\s+)?(?:auto|int|long\s+long|double|float|char|bool|string|size_t|[A-Z]\w*)\s*(?:&|\*)?\s*(\w+)\s*:\s*([^)]+)\)/g,
    'for (let $1 of $2)'
  );

  // Convert standard for-loop declarations: for (int i = 0; ...)
  code = code.replace(
    /\bfor\s*\(\s*(?:const\s+)?(?:unsigned\s+)?(?:long\s+long|int|size_t|double|float|char|auto)\s+/g,
    'for (let '
  );

  // Convert C++ cout/cerr stream statements: cout << a << b << endl;
  code = convertStreamStatements(code);

  // Convert cin >> a >> b;
  code = code.replace(/\bcin\s*>>\s*([^;]+);/g, (_m, rhs) => {
    const vars = rhs.split('>>').map((v: string) => v.trim()).filter(Boolean);
    return vars.map((v: string) => `${v} = __cinRead(${v});`).join(' ');
  });

  // Avoid JS reserved keyword 'in' when students name an ifstream variable `in`
  code = code.replace(/\bifstream\s+in\s*\(/g, 'ifstream __inStream(');
  code = code.replace(/\bgetline\s*\(\s*in\s*,/g, 'getline(__inStream,');
  code = code.replace(/\bin\.(is_open|close)\s*\(/g, '__inStream.$1(');

  // Convert getline(cin, var) / getline(inFile, var)
  code = code.replace(/\bgetline\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)/g, '((__line = __getline($1)) !== null ? (($2 = __line), true) : false)');

  // Convert function definitions: ReturnType fnName(ParamType p1, ...) {
  const typePattern = '(?:(?:const\\s+)?(?:unsigned\\s+)?(?:long\\s+long|int|double|float|char|bool|void|string|size_t|auto|vector\\s*<[^>]+>|array\\s*<[^>]+>|[A-Z]\\w*)(?:\\s*(?:&|\\*))?)';
  const fnRegex = new RegExp(
    `(^|\\n)[ \\t]*(?:inline\\s+|static\\s+)?${typePattern}\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*(?:const\\s*)?\\{`,
    'g'
  );
  code = code.replace(fnRegex, (_m, lead, fnName, params) => {
    if (['if', 'for', 'while', 'switch', 'catch'].includes(fnName)) return _m;
    const cleanParams = cleanParamList(params);
    return `${lead}function ${fnName}(${cleanParams}) {`;
  });

  // Convert C++ struct/class object instantiation BEFORE prototype stripping:
  // Student s("Ada", 92); -> let s = new Student("Ada", 92);
  code = code.replace(
    /(^|[\n;{]\s*)([A-Z]\w*)\s+([a-z_]\w*)\s*\(([^;)]*)\)\s*;/g,
    '$1let $3 = new $2($4);'
  );
  code = code.replace(
    /(^|[\n;{]\s*)([A-Z]\w*)\s+([a-z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g,
    '$1let $3 = new $2($4);'
  );

  // Remove standalone function prototypes (e.g. "int gcd(int a, int b);")
  const protoRegex = new RegExp(`^[ \\t]*${typePattern}\\s+\\w+\\s*\\([^)]*\\)\\s*;[ \\t]*$`, 'gm');
  code = code.replace(protoRegex, '');

  // Convert vector/array declarations with size or initializer
  // vector<int> v = {1, 2, 3}; -> let v = __vec([1, 2, 3]);
  code = code.replace(
    /\b(?:const\s+)?vector\s*<[^>]+>\s+(\w+)\s*=\s*\{([^}]*)\}\s*;/g,
    'let $1 = __vec([$2]);'
  );
  // vector<int> v{1, 2, 3};
  code = code.replace(
    /\b(?:const\s+)?vector\s*<[^>]+>\s+(\w+)\s*\{([^}]*)\}\s*;/g,
    'let $1 = __vec([$2]);'
  );
  // vector<int> v(n, val); or vector<int> v;
  code = code.replace(
    /\b(?:const\s+)?vector\s*<[^>]+>\s+(\w+)\s*\(([^,)]+)(?:,\s*([^)]+))?\)\s*;/g,
    (_m, name, n, val) => `let ${name} = __vec(Array.from({length: ${n}}, () => ${val ?? '0'}));`
  );
  code = code.replace(/\b(?:const\s+)?vector\s*<[^>]+>\s+(\w+)\s*;/g, 'let $1 = __vec([]);');

  // C-style fixed arrays: int a[5] = {1,2,3,4,5}; or int a[] = {1,2};
  code = code.replace(
    /\b(?:const\s+)?(?:int|long\s+long|double|float|char|bool|string)\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}\s*;/g,
    'let $1 = __vec([$2]);'
  );
  // File streams: ofstream out("file.txt"); ifstream in("file.txt");
  code = code.replace(/\bofstream\s+(\w+)\s*\(([^)]+)\)\s*;/g, 'let $1 = new __Ofstream($2);');
  code = code.replace(/\bifstream\s+(\w+)\s*\(([^)]+)\)\s*;/g, 'let $1 = new __Ifstream($2);');

  // Convert simple variable declarations: const/constexpr/primitive/string
  code = code.replace(
    /\b(?:constexpr|const)\s+(?:unsigned\s+)?(?:long\s+long|int|double|float|char|bool|string|size_t|auto)\s+/g,
    'const '
  );
  code = code.replace(
    /\b(?:unsigned\s+)?(?:long\s+long|int|double|float|char|bool|string|size_t|auto)\s+(?=[a-zA-Z_]\w*\s*(?:=|;|,))/g,
    'let '
  );

  // Convert C++ struct/class object instantiation: Student s("Ada", 92); -> let s = new Student("Ada", 92);
  code = code.replace(
    /(^|[\n;{]\s*)([A-Z]\w*)\s+([a-z_]\w*)\s*\(([^;)]*)\)\s*;/g,
    '$1let $3 = new $2($4);'
  );
  code = code.replace(
    /(^|[\n;{]\s*)([A-Z]\w*)\s+([a-z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g,
    '$1let $3 = new $2($4);'
  );

  // Convert C++ exceptions: catch (const invalid_argument& e) -> catch (e)
  code = code.replace(/\bcatch\s*\(\s*(?:const\s+)?[\w:]+\s*&?\s*(\w+)\s*\)/g, 'catch ($1)');
  code = code.replace(/\bthrow\s+(?:invalid_argument|runtime_error|out_of_range)\s*\(/g, 'throw new __CppError(');

  // Replace nullptr with null, string::npos with -1
  code = code.replace(/\bnullptr\b/g, 'null');
  code = code.replace(/\bstring::npos\b/g, '-1');

  // Inject infinite-loop guard into while/for/do blocks
  code = code.replace(/\b(while\s*\([^)]*\)\s*\{)/g, '$1 __tick();');
  code = code.replace(/\b(for\s*\([^)]*\)\s*\{)/g, '$1 __tick();');
  code = code.replace(/\b(do\s*\{)/g, '$1 __tick();');

  return { js: code };
}

function fixNestedMathTrunc(src: string): string {
  const token = 'Math.trunc(Number(';
  let idx = src.indexOf(token);
  let out = src;
  while (idx !== -1) {
    let depth = 2;
    let i = idx + token.length;
    while (i < out.length && depth > 1) {
      if (out[i] === '(') depth++;
      else if (out[i] === ')') depth--;
      i++;
    }
    out = out.slice(0, i) + ')' + out.slice(i);
    idx = out.indexOf(token, i + 1);
  }
  return out;
}

function cleanParamList(params: string): string {
  if (!params.trim()) return '';
  return params
    .split(',')
    .map((p) => {
      const cleaned = p
        .replace(/=[^,]+$/, (def) => def)
        .trim();
      const [lhs, defVal] = cleaned.split('=').map((s) => s.trim());
      const tokens = lhs.replace(/[&*]/g, ' ').trim().split(/\s+/);
      const name = tokens[tokens.length - 1] || '_arg';
      return defVal !== undefined ? `${name} = ${defVal}` : name;
    })
    .join(', ');
}

function convertStreamStatements(code: string): string {
  // Handle lines with cout << ... ; or cerr << ... ; or fileOut << ... ;
  return code.replace(/\b(cout|cerr|[a-z_]\w*Out|[a-z_]\w*File|out)\s*<<\s*([^;]+);/g, (_m, target, rest) => {
    const parts = splitShiftParts(rest);
    const fn = target === 'cout' ? '__cout' : target === 'cerr' ? '__cerr' : `${target}.__write`;
    return `${fn}(${parts.join(', ')});`;
  });
}

function splitShiftParts(expr: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  let inStr: string | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (inStr) {
      cur += ch;
      if (ch === '\\') {
        cur += expr[++i] || '';
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (depth === 0 && ch === '<' && expr[i + 1] === '<') {
      parts.push(cur.trim());
      cur = '';
      i++;
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function convertCppClasses(code: string): string {
  // Match simple single-level struct/class blocks: class Name [: public Base] { ... };
  const classRegex = /\b(?:class|struct)\s+(\w+)(?:\s*:\s*public\s+(\w+))?\s*\{([\s\S]*?)\}\s*;/g;
  return code.replace(classRegex, (_m, name, base, body) => {
    let cleaned = body
      .replace(/\b(public|private|protected)\s*:/g, '')
      .replace(/\bvirtual\s+~\w+\s*\(\s*\)\s*(?:=\s*default\s*;|\{\s*\})/g, '')
      .replace(/\bvirtual\s+/g, '')
      .replace(/\boverride\b/g, '')
      .replace(/\)\s*(?:const\s*)?=\s*0\s*;/g, ') { throw new Error("Pure virtual method not implemented"); }');

    // Convert constructor Name(params) : init(x) { body } -> constructor(params) { ... }
    const ctorRe = new RegExp(`\\b${name}\\s*\\(([^)]*)\\)\\s*(?::\\s*([^{]+))?\\{`, 'g');
    cleaned = cleaned.replace(ctorRe, (_cm: string, params: string, initList: string) => {
      const cleanP = cleanParamList(params);
      let initAssign = '';
      if (initList) {
        const inits = initList.split(',').map((s) => s.trim()).filter(Boolean);
        for (const item of inits) {
          const im = item.match(/^(\w+)\s*\((.*)\)$/);
          if (im) {
            if (base && im[1] === base) initAssign = `super(${im[2]}); ` + initAssign;
            else initAssign += `this.${im[1]} = ${im[2]}; `;
          }
        }
      }
      if (base && !initAssign.includes('super(')) initAssign = 'super(); ' + initAssign;
      return `constructor(${cleanP}) { ${initAssign}`;
    });

    // Convert member functions: RetType method(params) const { -> method(params) {
    cleaned = cleaned.replace(
      /(^|\n)[ \t]*(?:const\s+)?(?:long\s+long|int|double|float|char|bool|void|string|size_t|auto|vector<[^>]+>)\s+(\w+)\s*\(([^)]*)\)\s*(?:const\s*)?\{/g,
      (_mm: string, lead: string, mName: string, mParams: string) =>
        `${lead}${mName}(${cleanParamList(mParams)}) {`
    );

    // Convert member field declarations: double width; -> width = 0;
    cleaned = cleaned.replace(
      /(^|\n)[ \t]*(?:const\s+)?(?:long\s+long|int|double|float|char|bool|string|size_t|vector<[^>]+>)\s+(\w+)(?:\s*=\s*([^;]+))?\s*;/g,
      (_fm: string, lead: string, fName: string, fVal: string) =>
        `${lead}${fName} = ${fVal ?? 'null'};`
    );

    // Bind unqualified member access inside methods? In our C++ labs we use this-> or clean field names; convert this-> to this.
    cleaned = cleaned.replace(/\bthis->/g, 'this.');

    return `class ${name}${base ? ` extends ${base}` : ''} {\n${cleaned}\n}`;
  });
}

function createSandboxRuntime(stdinText = '') {
  let stdout = '';
  let stderr = '';
  let fixedMode = false;
  let precision: number | null = null;
  let steps = 0;
  const MAX_STEPS = 250000;
  const vfs: Record<string, string> = {};

  const stdinLines = stdinText.length ? stdinText.replace(/\r\n/g, '\n').split('\n') : [];
  let lineCursor = 0;
  const tokens = stdinText.trim() ? stdinText.trim().split(/\s+/) : [];
  let tokenCursor = 0;

  const __tick = () => {
    steps++;
    if (steps > MAX_STEPS) {
      throw new Error('Execution timed out: possible infinite loop (>250,000 iterations).');
    }
  };

  const endl = Symbol('endl');
  const fixed = Symbol('fixed');
  const setprecision = (n: number) => ({ __setprecision: n });

  const formatVal = (v: unknown): string => {
    if (v === endl) return '\n';
    if (v === fixed) {
      fixedMode = true;
      return '';
    }
    if (v && typeof v === 'object' && '__setprecision' in (v as Record<string, unknown>)) {
      precision = Number((v as { __setprecision: number }).__setprecision);
      return '';
    }
    if (typeof v === 'number' && fixedMode && precision !== null && Number.isFinite(v)) {
      return v.toFixed(precision);
    }
    if (typeof v === 'boolean') return v ? '1' : '0';
    return String(v ?? '');
  };

  const __cout = (...args: unknown[]) => {
    for (const a of args) stdout += formatVal(a);
  };
  const __cerr = (...args: unknown[]) => {
    for (const a of args) stderr += formatVal(a);
  };

  const __cinRead = (currentVal: unknown) => {
    if (tokenCursor >= tokens.length) return currentVal;
    const tok = tokens[tokenCursor++];
    if (typeof currentVal === 'number') {
      const n = Number(tok);
      return Number.isNaN(n) ? 0 : n;
    }
    return tok;
  };

  const __getline = (src: unknown): string | null => {
    if (src && typeof src === 'object' && '__nextLine' in (src as Record<string, unknown>)) {
      return (src as { __nextLine: () => string | null }).__nextLine();
    }
    if (lineCursor >= stdinLines.length) return null;
    return stdinLines[lineCursor++];
  };

  class __CppError extends Error {
    what() {
      return this.message;
    }
  }

  class __Ofstream {
    filename: string;
    isOpen = true;
    constructor(filename: string) {
      this.filename = filename;
      vfs[filename] = '';
    }
    is_open() {
      return this.isOpen;
    }
    __write(...args: unknown[]) {
      for (const a of args) vfs[this.filename] += formatVal(a);
    }
    close() {
      this.isOpen = false;
    }
  }

  class __Ifstream {
    lines: string[] = [];
    cursor = 0;
    openFlag = false;
    constructor(filename: string) {
      if (Object.prototype.hasOwnProperty.call(vfs, filename)) {
        this.openFlag = true;
        this.lines = vfs[filename].replace(/\r\n/g, '\n').split('\n');
        if (this.lines.length && this.lines[this.lines.length - 1] === '') this.lines.pop();
      }
    }
    is_open() {
      return this.openFlag;
    }
    __nextLine(): string | null {
      if (!this.openFlag || this.cursor >= this.lines.length) return null;
      return this.lines[this.cursor++];
    }
    close() {
      this.openFlag = false;
    }
  }

  const __vec = <T,>(arr: T[] = []) => {
    const a = Array.isArray(arr) ? [...arr] : [];
    const ext = a as T[] & {
      push_back: (v: T) => void;
      pop_back: () => T | undefined;
      size: () => number;
      empty: () => boolean;
      front: () => T;
      back: () => T;
      clear: () => void;
    };
    ext.push_back = (v: T) => { a.push(v); };
    ext.pop_back = () => a.pop();
    ext.size = () => a.length;
    ext.empty = () => a.length === 0;
    ext.front = () => a[0];
    ext.back = () => a[a.length - 1];
    ext.clear = () => { a.length = 0; };
    return ext;
  };

  const assert = (cond: unknown, msg = 'Assertion failed') => {
    if (!cond) throw new __CppError(msg);
  };

  return {
    getStdout: () => stdout,
    getStderr: () => stderr,
    vfs,
    env: {
      __tick,
      __cout,
      __cerr,
      __cinRead,
      __getline,
      __vec,
      __CppError,
      __Ofstream,
      __Ifstream,
      endl,
      fixed,
      setprecision,
      assert,
      cin: 'cin',
      to_string: (x: unknown) => String(x),
      sqrt: Math.sqrt,
      pow: Math.pow,
      abs: Math.abs,
      fabs: Math.abs,
      floor: Math.floor,
      ceil: Math.ceil,
      round: Math.round,
      min: Math.min,
      max: Math.max,
      M_PI: Math.PI,
      tolower: (c: string) => String(c).toLowerCase(),
      toupper: (c: string) => String(c).toUpperCase(),
      isalpha: (c: string) => /^[a-zA-Z]$/.test(String(c)),
      isdigit: (c: string) => /^[0-9]$/.test(String(c)),
      isspace: (c: string) => /^\s$/.test(String(c)),
      sort: (a: number[]) => a.sort((x, y) => x - y),
      reverse: (a: unknown[]) => a.reverse(),
    },
  };
}

export function runCppCode(code: string, stdinText = ''): CppRunResult {
  const start = performance.now();
  const { js, error } = transpileCpp17ToJs(code);
  if (error) {
    return { stdout: '', stderr: error, durationMs: Math.round(performance.now() - start), ok: false };
  }

  const rt = createSandboxRuntime(stdinText);
  const envKeys = Object.keys(rt.env);
  const envVals = Object.values(rt.env);

  // Attach non-enumerable string/array C++ helper shims safely inside the execution scope
  const wrapped = `
    "use strict";
    let __line = null;
    ${js}
    if (typeof main === "function") {
      return main();
    }
    return 0;
  `;

  try {
    const fn = new Function(...envKeys, wrapped);
    const rv = fn(...envVals);
    return {
      stdout: rt.getStdout(),
      stderr: rt.getStderr(),
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      ok: true,
      returnValue: rv,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      stdout: rt.getStdout(),
      stderr: rt.getStderr() ? `${rt.getStderr()}\nRuntime Error: ${msg}` : `Runtime Error: ${msg}`,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      ok: false,
    };
  }
}

export function gradeCppLab(
  studentCode: string,
  testCases: CppGraderTestCase[],
  stdinText = ''
): CppGraderPayload {
  const { js, error } = transpileCpp17ToJs(studentCode);
  const totalWeight = testCases.reduce((s, t) => s + t.weight, 0);

  if (error) {
    return {
      tests: testCases.map((tc) => ({
        id: tc.id,
        label: tc.label,
        hidden: tc.hidden,
        weight: tc.weight,
        passed: false,
        detail: error,
      })),
      earnedWeight: 0,
      totalWeight,
      scorePct: 0,
      stdout: '',
    };
  }

  const results: CppGraderTestResult[] = [];
  let capturedStdout = '';

  for (const tc of testCases) {
    const rt = createSandboxRuntime(stdinText);
    const envKeys = Object.keys(rt.env);
    const envVals = Object.values(rt.env);

    const harness = `
      "use strict";
      let __line = null;
      ${js}
      const __getStdout = () => __readOut();
      const __vfs = __getVfs();
      ${tc.testScript}
    `;

    try {
      const fn = new Function(...envKeys, '__readOut', '__getVfs', harness);
      fn(...envVals, rt.getStdout, () => rt.vfs);
      if (!capturedStdout && rt.getStdout()) capturedStdout = rt.getStdout();
      results.push({
        id: tc.id,
        label: tc.label,
        hidden: tc.hidden,
        weight: tc.weight,
        passed: true,
        detail: 'Passed',
      });
    } catch (err) {
      if (!capturedStdout && rt.getStdout()) capturedStdout = rt.getStdout();
      results.push({
        id: tc.id,
        label: tc.label,
        hidden: tc.hidden,
        weight: tc.weight,
        passed: false,
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const earnedWeight = results.filter((r) => r.passed).reduce((s, r) => s + r.weight, 0);
  const scorePct = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return {
    tests: results,
    earnedWeight,
    totalWeight,
    scorePct,
    stdout: capturedStdout,
  };
}
