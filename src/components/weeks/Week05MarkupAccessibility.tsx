import React, { useEffect, useMemo, useState } from 'react';
import { Accessibility, ArrowRightLeft, Code2, Keyboard, Play, TreePine } from 'lucide-react';
import { SYLLABUS_WEEKS } from '../../data/syllabus';
import { ConceptCard, LabCheckItem, QuizQuestion } from '../../types/course';
import { LessonLayout } from '../common/LessonLayout';
import { CodeEditor } from '../common/CodeEditor';
import { WebSandbox } from '../common/WebSandbox';
import { LabVerifier } from '../common/LabVerifier';
import { QuizEngine } from '../common/QuizEngine';
import { useProgress } from '../../store/progressStore';

const CONCEPTS: ConceptCard[] = [
  {
    title: 'Semantic HTML & the DOM Tree',
    plainEnglish:
      'HTML gives your page meaning, not just looks. Using meaningful tags like <header>, <nav>, <main>, <article>, and <button> helps browsers, search engines, and screen readers understand your page. Inside the browser, HTML becomes a live tree of objects called the DOM.',
    keyPoints: [
      'Avoid using <div> for everything; semantic tags provide built-in keyboard focus and landmarks.',
      'Forms should pair every <input> with a matching <label for="..."> and use proper types (email, required).',
      'Tables should reserve <thead>, <th>, and scope="col" for real tabular data—never for page layout.',
    ],
    academicNote:
      'WHATWG HTML Living Standard defines the exact tree-construction algorithm that parses markup into the DOM.',
  },
  {
    title: 'Web Accessibility (WCAG 2.2 POUR Principles)',
    plainEnglish:
      'An accessible website can be used comfortably by everyone—including people who navigate only with a keyboard, use a screen reader, or have low vision. WCAG sums this up with four easy words: POUR (Perceivable, Operable, Understandable, Robust).',
    keyPoints: [
      'Perceivable: Provide alt text on images, captions on videos, and strong colour contrast (at least 4.5:1 for normal text).',
      'Operable: Every button, link, and form control must work smoothly with Tab, Shift+Tab, and Enter on a keyboard.',
      'Understandable & Robust: Clear error messages, proper <label> bindings, and valid semantic HTML.',
    ],
    academicNote:
      'W3C WCAG 2.2 Level AA is the widely adopted legal and academic accessibility standard worldwide.',
  },
  {
    title: 'XML Syntax, Namespaces, Schemas (XSD) & XSLT',
    plainEnglish:
      'XML is stricter than HTML: every opening tag must have an exact closing tag, and tags are case-sensitive. When two organizations combine XML documents that both have a <title> tag (like a book title vs. a professor’s title), XML Namespaces (xmlns) keep them from colliding.',
    keyPoints: [
      'XML Namespaces (e.g., xmlns:edu="https://campus.edu/ns") uniquely qualify element names.',
      'XML Schema (XSD) validates data types, required fields, and structure before a system accepts a document.',
      'XSLT transforms XML documents automatically into HTML, PDF, or other XML formats.',
    ],
    academicNote:
      'W3C XML 1.0, XML Namespaces, and XSD remain foundational in SVG, RSS/Atom, healthcare (HL7), and banking APIs.',
  },
  {
    title: 'JSON vs. XML: Choosing the Right Representation',
    plainEnglish:
      'JSON strips away closing tags and attributes, representing data as clean key-value objects and arrays. That makes JSON smaller over mobile networks and effortless to parse in JavaScript and Python—while XML wins for rich document markup and strict enterprise schemas.',
    keyPoints: [
      'JSON natively distinguishes numbers, booleans, arrays, objects, and null (whereas raw XML values are all text unless paired with an XSD).',
      'Being able to transform equivalent records cleanly between XML and JSON is essential for integrating legacy and modern web services.',
    ],
    academicNote:
      'RFC 8259 specifies JSON; JSON Schema provides optional structural validation comparable to XSD.',
  },
];

const STARTER_HTML = `<main>
  <h1>MSc Course Registration</h1>
  <form>
    <label for="student-name">Full Name</label><br />
    <input id="student-name" name="name" type="text" required placeholder="Ada Lovelace" /><br /><br />

    <label for="student-email">University Email</label><br />
    <input id="student-email" name="email" type="email" required placeholder="ada@campus.edu" /><br /><br />

    <!-- TODO: Add an accessible <label> for the course select and a real <button type="submit"> -->
    <select id="course" name="course">
      <option value="CSC817">CSC 817 — Internet Technologies</option>
      <option value="CSC811">CSC 811 — Advanced Algorithms</option>
    </select><br /><br />

    <div onclick="alert('Submitted')">Register</div>
  </form>
</main>`;

const SAMPLE_XML = `<student id="MSC-2026-01">
  <name>Amina Bello</name>
  <course>CSC 817</course>
  <credits>3</credits>
</student>`;

const SAMPLE_JSON = `{
  "student": {
    "name": "Amina Bello",
    "course": "CSC 817",
    "credits": 3
  }
}`;

const QUIZ: QuizQuestion[] = [
  {
    id: 'w5-q1',
    question: 'What do the four WCAG accessibility principles (POUR) stand for?',
    options: [
      'Portable, Open, Unified, Responsive',
      'Perceivable, Operable, Understandable, Robust',
      'Private, Optimized, Usable, Reliable',
      'Parsed, Ordered, Unique, Rendered',
    ],
    correctIndex: 1,
    explanation:
      'WCAG organizes accessibility guidelines under Perceivable, Operable, Understandable, and Robust.',
  },
  {
    id: 'w5-q2',
    question: 'Why should you use <button type="submit"> instead of <div onclick="..."> for submitting a form?',
    options: [
      '<div> elements cannot contain text.',
      '<button> provides built-in keyboard focus (Tab/Enter), screen-reader role announcements, and native form submission.',
      '<button> makes the server run twice as fast.',
      'Browsers block onclick on <div>.',
    ],
    correctIndex: 1,
    explanation:
      'Native <button> elements are keyboard-operable and announce their interactive role to assistive technologies automatically.',
  },
  {
    id: 'w5-q3',
    question: 'What problem do XML Namespaces (xmlns) solve?',
    options: [
      'They compress XML images.',
      'They prevent tag-name collisions when combining XML vocabularies from different organizations (e.g., two different <title> elements).',
      'They replace HTTPS encryption.',
      'They convert XML into CSS.',
    ],
    correctIndex: 1,
    explanation:
      'Namespaces bind prefixes to unique URIs so elements with identical local names from different schemas never clash.',
  },
  {
    id: 'w5-q4',
    question: 'When is JSON usually preferred over XML in modern web APIs?',
    options: [
      'When you want compact payloads that map directly to JavaScript/Python objects with native numbers, booleans, and arrays.',
      'When you need XML namespaces and XSLT stylesheets.',
      'When you are drawing vector graphics (SVG).',
      'JSON cannot represent arrays or numbers.',
    ],
    correctIndex: 0,
    explanation:
      'JSON has less syntactic overhead than XML and deserializes natively into objects/dictionaries in browsers and Python.',
  },
];

export const Week05MarkupAccessibility: React.FC<{
  onNavigateWeek: (week: number) => void;
}> = ({ onNavigateWeek }) => {
  const meta = SYLLABUS_WEEKS[4];
  const { state, recordQuizResult } = useProgress();

  const [htmlCode, setHtmlCode] = useState(STARTER_HTML);
  const [xmlText, setXmlText] = useState(SAMPLE_XML);
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [dataError, setDataError] = useState<string | null>(null);
  const [didXmlToJson, setDidXmlToJson] = useState(false);
  const [didJsonToXml, setDidJsonToXml] = useState(false);
  const [tabFocusIdx, setTabFocusIdx] = useState(0);
  const [tabAnimating, setTabAnimating] = useState(false);

  useEffect(() => {
    if (!tabAnimating) return;
    if (tabFocusIdx >= 3) {
      setTabAnimating(false);
      return;
    }
    const t = setTimeout(() => setTabFocusIdx((i) => i + 1), 700);
    return () => clearTimeout(t);
  }, [tabAnimating, tabFocusIdx]);

  const audit = useMemo(() => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlCode, 'text/html');
    const hasMain = Boolean(doc.querySelector('main'));
    const hasHeading = Boolean(doc.querySelector('h1'));
    const inputs = Array.from(doc.querySelectorAll('input, select, textarea'));
    const allControlsLabeled =
      inputs.length >= 3 &&
      inputs.every((el) => {
        const id = el.getAttribute('id');
        return Boolean(id && doc.querySelector(`label[for="${id}"]`));
      });
    const hasRealButton = Boolean(
      doc.querySelector('button[type="submit"], button:not([type])')
    );
    const hasDivClick = Boolean(doc.querySelector('div[onclick]'));

    const treeLines: string[] = [];
    const walk = (el: Element, depth: number) => {
      if (depth > 4 || treeLines.length > 18) return;
      const idAttr = el.id ? `#${el.id}` : '';
      treeLines.push(`${'  '.repeat(depth)}<${el.tagName.toLowerCase()}${idAttr}>`);
      Array.from(el.children).forEach((child) => walk(child, depth + 1));
    };
    Array.from(doc.body.children).forEach((c) => walk(c, 0));

    return {
      hasMain,
      hasHeading,
      allControlsLabeled,
      hasRealButton: hasRealButton && !hasDivClick,
      treeLines,
    };
  }, [htmlCode]);

  const convertXmlToJson = () => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, 'application/xml');
      if (doc.querySelector('parsererror')) {
        setDataError('Invalid XML syntax — check that every opening tag has a matching closing tag.');
        return;
      }
      setDataError(null);
      const root = doc.documentElement;
      const obj: Record<string, unknown> = {};
      for (const attr of Array.from(root.attributes)) {
        obj[`@${attr.name}`] = attr.value;
      }
      for (const child of Array.from(root.children)) {
        const text = child.textContent?.trim() ?? '';
        obj[child.tagName] = /^\d+$/.test(text) ? Number(text) : text;
      }
      setJsonText(JSON.stringify({ [root.tagName]: obj }, null, 2));
      setDidXmlToJson(true);
    } catch {
      setDataError('Could not parse XML.');
    }
  };

  const convertJsonToXml = () => {
    try {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      const entries = Object.entries(parsed);
      if (entries.length !== 1 || typeof entries[0][1] !== 'object' || entries[0][1] === null) {
        setDataError('JSON must have a single root object key (e.g., { "student": { ... } }).');
        return;
      }
      setDataError(null);
      const [rootTag, body] = entries[0];
      const attrs: string[] = [];
      const children: string[] = [];
      for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
        if (k.startsWith('@')) {
          attrs.push(`${k.slice(1)}="${String(v)}"`);
        } else {
          children.push(`  <${k}>${String(v)}</${k}>`);
        }
      }
      const attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
      setXmlText(`<${rootTag}${attrStr}>\n${children.join('\n')}\n</${rootTag}>`);
      setDidJsonToXml(true);
    } catch {
      setDataError('Invalid JSON syntax — check quotes and commas.');
    }
  };

  const labChecks: LabCheckItem[] = [
    {
      id: 'w5-semantic-landmark',
      label: 'Use semantic <main> and <h1> landmarks',
      description: 'Wrap your form content inside <main> with a clear <h1> heading.',
      passed: audit.hasMain && audit.hasHeading,
    },
    {
      id: 'w5-accessible-labels',
      label: 'Attach a <label for="..."> to every input and <select>',
      description: 'Ensure the course <select id="course"> also has a matching <label for="course">.',
      passed: audit.allControlsLabeled,
      hint: 'Add <label for="course">Select Course</label> right above the <select id="course"> element.',
    },
    {
      id: 'w5-native-button',
      label: 'Replace <div onclick> with a keyboard-accessible <button type="submit">',
      description: 'Remove the clickable <div> and use a real <button type="submit">Register</button>.',
      passed: audit.hasRealButton,
      hint: 'Replace <div onclick="alert(\'Submitted\')">Register</div> with <button type="submit">Register</button>.',
    },
    {
      id: 'w5-xml-to-json',
      label: 'Transform structured data bidirectionally (XML ↔ JSON)',
      description: 'Run both XML → JSON and JSON → XML conversions below.',
      passed: (didXmlToJson || didJsonToXml) && !dataError,
      hint: 'Click "XML → JSON" and "JSON → XML" in the Structured Data Converter.',
    },
  ];

  const visualizer = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <TreePine className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Live DOM Tree &amp; WCAG Accessibility Landmark Inspector
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          As you edit HTML in the Live Lab, the browser parses it into this exact Document Object Model (DOM) tree:
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <pre className="rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs p-4 overflow-x-auto leading-relaxed">
            {audit.treeLines.join('\n') || '(Empty document)'}
          </pre>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Accessibility className="w-4 h-4 text-indigo-500" />
              Live WCAG Quick Audit
            </p>
            <p className={audit.hasMain ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
              {audit.hasMain ? '✓' : '✗'} Main landmark (&lt;main&gt;) present
            </p>
            <p className={audit.allControlsLabeled ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
              {audit.allControlsLabeled ? '✓' : '✗'} Every input/select has a matching &lt;label for&gt;
            </p>
            <p className={audit.hasRealButton ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
              {audit.hasRealButton ? '✓' : '✗'} Native keyboard-operable &lt;button&gt; used (no clickable &lt;div&gt;)
            </p>
          </div>
        </div>
      </div>

      {/* Animated Keyboard Tab-Order Visualizer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Animated Keyboard Navigation (Tab Order) — Semantic vs. Clickable &lt;div&gt;
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Watch how pressing Tab moves focus through native HTML controls—and completely skips an inaccessible &lt;div onclick&gt;!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTabFocusIdx(0);
              setTabAnimating(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Animate Tab Key
          </button>
        </div>

        <div className="grid sm:grid-cols-4 gap-3 text-xs font-mono">
          {[
            { idx: 0, tag: '<input id="name">', status: 'Focusable ✓', focusable: true },
            { idx: 1, tag: '<select id="course">', status: 'Focusable ✓', focusable: true },
            { idx: -1, tag: '<div onclick="...">', status: 'SKIPPED by Tab ✗', focusable: false },
            { idx: 2, tag: '<button type="submit">', status: 'Focusable + Enter ✓', focusable: true },
          ].map((item) => {
            const isFocused = item.focusable && tabFocusIdx === item.idx;
            return (
              <div
                key={item.tag}
                className={`p-3.5 rounded-xl border-2 transition-all ${
                  isFocused
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 ring-4 ring-indigo-500/30 scale-[1.02]'
                    : !item.focusable
                    ? 'border-dashed border-rose-400 bg-rose-50/50 dark:bg-rose-950/20 opacity-75'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                }`}
              >
                <p className="font-bold text-slate-900 dark:text-white">{item.tag}</p>
                <p className={`mt-1 text-[11px] ${item.focusable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500 font-bold'}`}>
                  {item.status}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const lab = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Practical Lab 5A: Accessible HTML Registration Form
        </h2>
        <div className="grid lg:grid-cols-2 gap-4">
          <CodeEditor
            value={htmlCode}
            onChange={setHtmlCode}
            defaultValue={STARTER_HTML}
            language="html"
            title="registration.html"
            height="300px"
          />
          <WebSandbox
            htmlCode={htmlCode}
            cssCode="label { font-weight: 600; font-size: 14px; } input, select { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 6px; margin-top: 4px; width: 100%; max-width: 320px; } button { background: #4f46e5; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }"
            title="Live Accessible Form Preview"
            height="240px"
            showConsole={false}
          />
        </div>
      </div>

      {/* Bidirectional XML <-> JSON Converter */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Practical Lab 5B: Bidirectional XML ↔ JSON Transformer
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={convertXmlToJson}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              XML → JSON
            </button>
            <button
              type="button"
              onClick={convertJsonToXml}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            >
              JSON → XML
            </button>
          </div>
        </div>
        {dataError && (
          <p className="text-xs text-rose-500 font-medium">{dataError}</p>
        )}
        <div className="grid md:grid-cols-2 gap-4">
          <CodeEditor
            value={xmlText}
            onChange={setXmlText}
            defaultValue={SAMPLE_XML}
            language="xml"
            title="student.xml"
            height="180px"
          />
          <CodeEditor
            value={jsonText}
            onChange={setJsonText}
            defaultValue={SAMPLE_JSON}
            language="json"
            title="student.json"
            height="180px"
          />
        </div>
      </div>

      <LabVerifier week={5} checks={labChecks} />
    </div>
  );

  const quiz = (
    <QuizEngine
      title="Week 5 Knowledge Check"
      subtitle="Verify semantic HTML, WCAG accessibility, DOM, XML namespaces, and JSON."
      questions={QUIZ}
      bestScore={state.weeks[5]?.quizBestScore}
      onComplete={(score) => recordQuizResult(5, score)}
    />
  );

  return (
    <LessonLayout
      meta={meta}
      concepts={CONCEPTS}
      visualizer={visualizer}
      lab={lab}
      quiz={quiz}
      onNavigateWeek={onNavigateWeek}
    />
  );
};
