import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", ext: ".js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" },
  { id: "typescript", label: "TypeScript", ext: ".ts", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" },
  { id: "python", label: "Python", ext: ".py", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" },
  { id: "java", label: "Java", ext: ".java", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg" },
  { id: "cpp", label: "C++", ext: ".cpp", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg" },
  { id: "c", label: "C", ext: ".c", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg" },
  { id: "go", label: "Go", ext: ".go", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg" },
  { id: "rust", label: "Rust", ext: ".rs", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg" },
  { id: "html", label: "HTML", ext: ".html", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg" },
  { id: "css", label: "CSS", ext: ".css", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg" },
  { id: "json", label: "JSON", ext: ".json", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/json/json-original.svg" },
  { id: "sql", label: "SQL", ext: ".sql", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg" },
];

const TEMPLATES = {
  javascript: `// Replace this with your code, then click Analyze.
function add(a, b) {
  return a + b;
}

console.log(add(2, 3));
`,
  typescript: `// Replace this with your code, then click Analyze.
function add(a: number, b: number): number {
  return a + b;
}

console.log(add(2, 3));
`,
  python: `# Replace this with your code, then click Analyze.
def add(a, b):
    return a + b

print(add(2, 3))
`,
  java: `// Replace this with your code, then click Analyze.
public class Main {
    public static void main(String[] args) {
        System.out.println(add(2, 3));
    }

    static int add(int a, int b) {
        return a + b;
    }
}
`,
  cpp: `// Replace this with your code, then click Analyze.
#include <iostream>

int add(int a, int b) {
    return a + b;
}

int main() {
    std::cout << add(2, 3) << std::endl;
    return 0;
}
`,
  c: `// Replace this with your code, then click Analyze.
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main() {
    printf("%d\\n", add(2, 3));
    return 0;
}
`,
  go: `// Replace this with your code, then click Analyze.
package main

import "fmt"

func add(a int, b int) int {
    return a + b
}

func main() {
    fmt.Println(add(2, 3))
}
`,
  rust: `// Replace this with your code, then click Analyze.
fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    println!("{}", add(2, 3));
}
`,
  html: `<!-- Replace this with your code, then click Analyze. -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Example</title>
  </head>
  <body>
    <h1>Hello</h1>
  </body>
</html>
`,
  css: `/* Replace this with your code, then click Analyze. */
.card {
  padding: 16px;
  border-radius: 8px;
  background: #f5f5f5;
}
`,
  json: `{
  "name": "example",
  "version": "1.0.0",
  "items": [1, 2, 3]
}
`,
  sql: `-- Replace this with your code, then click Analyze.
SELECT id, name, email
FROM users
WHERE active = 1
ORDER BY created_at DESC;
`,
};

const BRACKET_COLORS = ["#d19a66", "#c678dd", "#56b6c2", "#e5c07b", "#98c379", "#61afef"];

function getApiEndpoint() {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) return `${configured.replace(/\/$/, "")}/api/code-review`;
  return "/api/code-review";
}

function makeTab(name, code = "", language = "javascript") {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    filename: name,
    code,
    language,
  };
}

function detectLanguage(filename) {
  const ext = (filename.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
  return LANGUAGES.find((l) => l.ext === ext)?.id || "javascript";
}

function filenameWithExt(base, ext) {
  const clean = (base || "main").trim().replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "") || "main";
  if (clean.includes(".")) return clean;
  return clean + ext;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function LanguageIcon({ lang, size = 40 }) {
  return (
    <img
      src={lang.icon}
      alt={`${lang.label} logo`}
      width={size}
      height={size}
      loading="lazy"
      style={{ display: "block", width: size, height: size, objectFit: "contain" }}
    />
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 2.5V5M12 19V21.5M4.22 4.22L5.99 5.99M18.01 18.01L19.78 19.78M2.5 12H5M19 12H21.5M4.22 19.78L5.99 18.01M18.01 5.99L19.78 4.22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14.5 3C13.8 2.8 13.05 2.7 12.28 2.7C7.71 2.7 4 6.41 4 10.98C4 15.55 7.71 19.26 12.28 19.26C15.17 19.26 17.72 17.78 19.2 15.52C18.64 15.66 18.05 15.74 17.44 15.74C13.71 15.74 10.68 12.71 10.68 8.98C10.68 6.55 11.96 4.41 13.89 3.27L14.5 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowLinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: "block" }}>
      <path d="M7 17L17 7M8 7H17V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function tokenizeLine(line, state, lang) {
  const tokens = [];
  let i = 0;
  const push = (type, text) => {
    if (!text) return;
    tokens.push({ type, text });
  };

  const isJsLike = ["javascript", "typescript", "java", "cpp", "c", "go", "rust", "json"].includes(lang);
  const isHashComment = ["python", "sql"].includes(lang);
  const lineComment = isHashComment ? (lang === "sql" ? "--" : "#") : "//";
  const blockEnd = lang === "html" ? "-->" : "*/";

  if (state.blockComment) {
    if (blockEnd && line.includes(blockEnd)) {
      const idx = line.indexOf(blockEnd);
      push("comment", line.slice(0, idx + blockEnd.length));
      const rest = tokenizeLine(line.slice(idx + blockEnd.length), { ...state, blockComment: false }, lang);
      return { tokens: tokens.concat(rest.tokens), state: rest.state };
    }
    push("comment", line);
    return { tokens, state };
  }

  while (i < line.length) {
    const ch = line[i];
    const two = line.slice(i, i + 2);
    const four = line.slice(i, i + 4);

    if (lang === "html" && four === "<!--") {
      const idx = line.indexOf("-->", i + 4);
      if (idx === -1) {
        push("comment", line.slice(i));
        return { tokens, state: { ...state, blockComment: true } };
      }
      push("comment", line.slice(i, idx + 3));
      i = idx + 3;
      continue;
    }

    if ((isJsLike || lang === "css" || lang === "sql") && two === "/*") {
      const idx = line.indexOf("*/", i + 2);
      if (idx === -1) {
        push("comment", line.slice(i));
        return { tokens, state: { ...state, blockComment: true } };
      }
      push("comment", line.slice(i, idx + 2));
      i = idx + 2;
      continue;
    }

    if ((isJsLike || lang === "python" || lang === "sql") && line.startsWith(lineComment, i)) {
      push("comment", line.slice(i));
      break;
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      let escaped = false;
      while (j < line.length) {
        const c = line[j];
        if (escaped) {
          escaped = false;
        } else if (c === "\\") {
          escaped = true;
        } else if (c === ch) {
          j++;
          break;
        }
        j++;
      }
      push("string", line.slice(i, j));
      i = j;
      continue;
    }

    if (/[(){}\[\]]/.test(ch)) {
      push("bracket", ch);
      i++;
      continue;
    }

    if (/\d/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9._xXa-fA-F]/.test(line[j])) j++;
      push("number", line.slice(i, j));
      i = j;
      continue;
    }

    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
      push("word", line.slice(i, j));
      i = j;
      continue;
    }

    push("plain", ch);
    i++;
  }

  return { tokens, state };
}

const KEYWORDS = {
  javascript: new Set(["import","from","export","default","function","return","const","let","var","if","else","for","while","do","switch","case","break","continue","try","catch","finally","throw","new","class","extends","super","this","async","await","true","false","null","undefined","typeof","instanceof","in","of"]),
  typescript: new Set(["import","from","export","default","function","return","const","let","var","if","else","for","while","do","switch","case","break","continue","try","catch","finally","throw","new","class","extends","super","this","async","await","true","false","null","undefined","typeof","instanceof","in","of","type","interface","implements","public","private","protected","readonly","enum","as","unknown","any","never"]),
  python: new Set(["def","return","import","from","as","if","elif","else","for","while","break","continue","try","except","finally","raise","class","pass","with","lambda","True","False","None","and","or","not","in","is","async","await","yield"]),
  java: new Set(["public","private","protected","class","static","void","int","long","double","float","boolean","char","String","new","return","if","else","for","while","do","switch","case","break","continue","try","catch","finally","throw","throws","import","package","extends","implements","interface","this","super","true","false","null"]),
  cpp: new Set(["#include","using","namespace","int","float","double","char","bool","void","class","struct","public","private","protected","return","if","else","for","while","do","switch","case","break","continue","try","catch","throw","new","delete","true","false","nullptr","const","auto","template","typename"]),
  c: new Set(["#include","#define","int","float","double","char","void","struct","return","if","else","for","while","do","switch","case","break","continue","const","static","sizeof","NULL","true","false"]),
  go: new Set(["package","import","func","return","var","const","type","struct","interface","if","else","for","range","switch","case","break","continue","go","defer","map","chan","select","true","false","nil"]),
  rust: new Set(["fn","let","mut","pub","struct","enum","impl","trait","use","mod","return","if","else","match","for","while","loop","break","continue","true","false","Some","None","Ok","Err","self","Self","const","static","where","async","await","move"]),
  sql: new Set(["SELECT","FROM","WHERE","INSERT","INTO","VALUES","UPDATE","SET","DELETE","CREATE","TABLE","DROP","ALTER","JOIN","LEFT","RIGHT","INNER","OUTER","ON","GROUP","BY","ORDER","LIMIT","AND","OR","NOT","NULL","AS","DISTINCT","HAVING"]),
  html: new Set([]),
  css: new Set([]),
  json: new Set(["true","false","null"]),
};

function buildHighlightedHtml(code, language) {
  const lines = code.split("\n");
  let state = { blockComment: false };
  let depth = 0;
  const out = [];

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const { tokens, state: nextState } = tokenizeLine(line, state, language);
    state = nextState;
    let lineHtml = "";
    for (const t of tokens) {
      const text = escapeHtml(t.text);
      if (t.type === "comment") {
        lineHtml += `<span class="tok-comment">${text}</span>`;
      } else if (t.type === "string") {
        lineHtml += `<span class="tok-string">${text}</span>`;
      } else if (t.type === "number") {
        lineHtml += `<span class="tok-number">${text}</span>`;
      } else if (t.type === "bracket") {
        const pair = { "(": ")", "[": "]", "{": "}" };
        if (pair[t.text]) {
          const color = BRACKET_COLORS[depth % BRACKET_COLORS.length];
          lineHtml += `<span class="tok-bracket" style="color:${color}">${text}</span>`;
          depth++;
        } else {
          depth = Math.max(0, depth - 1);
          const closeColor = BRACKET_COLORS[depth % BRACKET_COLORS.length];
          lineHtml += `<span class="tok-bracket" style="color:${closeColor}">${text}</span>`;
        }
      } else if (t.type === "word") {
        const kw = KEYWORDS[language] || KEYWORDS.javascript;
        const isKw = language === "sql" ? kw.has(t.text.toUpperCase()) : kw.has(t.text);
        if (isKw) lineHtml += `<span class="tok-keyword">${text}</span>`;
        else lineHtml += `<span class="tok-plain">${text}</span>`;
      } else {
        lineHtml += `<span class="tok-plain">${text}</span>`;
      }
    }
    out.push(lineHtml || " ");
  }
  return out.join("\n");
}

function SeverityIcon({ severity }) {
  const color =
    severity === "CRITICAL" || severity === "HIGH"
      ? "text-[#f14c4c]"
      : severity === "MEDIUM"
        ? "text-[#cca700]"
        : "text-[#3794ff]";

  return (
    <span className={`inline-block w-3.5 text-center shrink-0 ${color}`} aria-hidden="true">
      {severity === "CRITICAL" || severity === "HIGH" ? "●" : severity === "MEDIUM" ? "▲" : "i"}
    </span>
  );
}
function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("bytereview-theme");
      return saved ? saved === "dark" : true;
    } catch {
      return true;
    }
  });

  // Landing/setup screen
  const [setupDone, setSetupDone] = useState(false);
  const [setupLang, setSetupLang] = useState("javascript");
  const [setupName, setSetupName] = useState("main");

  const [tabs, setTabs] = useState([]);
  const [activeTabId, setActiveTabId] = useState("");
  const [cursorPos, setCursorPos] = useState({ ln: 1, col: 1 });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [fallbackText, setFallbackText] = useState("");
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const highlightRef = useRef(null);
  const fileInputRef = useRef(null);

  const activeFile = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0] || null,
    [tabs, activeTabId],
  );

  const code = activeFile?.code || "";
  const filename = activeFile?.filename || "untitled.js";
  const language = activeFile?.language || "javascript";

  useEffect(() => {
    try {
      localStorage.setItem("bytereview-theme", dark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  function startEditor(langId = setupLang) {
    const lang = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
    const name = filenameWithExt(setupName, lang.ext);
    const tab = makeTab(name, TEMPLATES[lang.id] || "", lang.id);
    setTabs([tab]);
    setActiveTabId(tab.id);
    setSetupDone(true);
    setTimeout(() => textareaRef.current?.focus(), 0);
  }

  function updateActiveCode(nextCode) {
    setTabs((prev) =>
      prev.map((t) => (t.id === activeFile?.id ? { ...t, code: nextCode } : t)),
    );
  }

  function updateActiveName(nextName) {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeFile?.id
          ? { ...t, filename: nextName || "untitled", language: detectLanguage(nextName || "") || t.language }
          : t,
      ),
    );
  }

  function changeActiveLanguage(langId) {
    const lang = LANGUAGES.find((l) => l.id === langId);
    if (!lang || !activeFile) return;
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeFile.id) return t;
        const base = t.filename.replace(/\.[^.]+$/, "") || "main";
        return { ...t, language: langId, filename: base + lang.ext };
      }),
    );
  }

  const lineCount = useMemo(() => Math.max(1, code.split("\n").length), [code]);
  const highlighted = useMemo(() => buildHighlightedHtml(code, language), [code, language]);

  function syncCursor(el) {
    if (!el) return;
    const pos = el.selectionStart || 0;
    const upto = el.value.slice(0, pos).split("\n");
    setCursorPos({
      ln: upto.length,
      col: upto[upto.length - 1].length + 1,
    });
  }

  function syncScroll(el) {
    if (gutterRef.current) gutterRef.current.scrollTop = el.scrollTop;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = el.scrollTop;
      highlightRef.current.scrollLeft = el.scrollLeft;
    }
  }

  async function reviewCode() {
    if (loading || !activeFile) return;
    if (!code.trim()) {
      setError("Editor is empty. Add some code first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let response;
      try {
        response = await axios.post(getApiEndpoint(), { code, filename });
      } catch (proxyErr) {
        const status = proxyErr?.response?.status;
        const proxyDown =
          window.location.hostname === "localhost" &&
          (!proxyErr?.response || status === 500 || status === 502 || status === 503 || status === 504);
        if (proxyDown) {
          try {
            response = await axios.post("http://localhost:3000/api/code-review", {
              code,
              filename,
            });
          } catch (directErr) {
            if (!directErr?.response) {
              throw new Error(
                "Could not connect to the backend on localhost:3000. Start it with: cd backend && npm run dev",
              );
            }
            throw directErr;
          }
        } else {
          throw proxyErr;
        }
      }

      if (response.data?.report) {
        setReport(response.data.report);
        setFallbackText("");
      } else {
        setReport(null);
        setFallbackText(response.data?.review || "No response received.");
      }
    } catch (err) {
      const serverMessage = err?.response?.data?.message;
      const networkDown = !err?.response;
      setError(
        serverMessage ||
          err?.message ||
          (networkDown
            ? "Could not connect to the backend. Start it with: cd backend && npm run dev"
            : "Analysis failed. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  }
  function handleEditorKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      reviewCode();
      return;
    }

    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const value = code;

    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        if (value.slice(lineStart, lineStart + 2) === "  ") {
          const next = value.slice(0, lineStart) + value.slice(lineStart + 2);
          updateActiveCode(next);
          requestAnimationFrame(() => {
            el.selectionStart = el.selectionEnd = Math.max(lineStart, start - 2);
            syncCursor(el);
          });
        }
      } else {
        const next = value.slice(0, start) + "  " + value.slice(end);
        updateActiveCode(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 2;
          syncCursor(el);
        });
      }
      return;
    }

    const pairs = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };
    if (pairs[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const close = pairs[e.key];
      const nextChar = value[end];
      if ((e.key === '"' || e.key === "'" || e.key === "`") && start === end && nextChar === e.key) {
        e.preventDefault();
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 1;
          syncCursor(el);
        });
        return;
      }
      e.preventDefault();
      const selected = value.slice(start, end);
      const next = value.slice(0, start) + e.key + selected + close + value.slice(end);
      updateActiveCode(next);
      requestAnimationFrame(() => {
        if (selected) {
          el.selectionStart = start + 1;
          el.selectionEnd = end + 1;
        } else {
          el.selectionStart = el.selectionEnd = start + 1;
        }
        syncCursor(el);
      });
      return;
    }

    if ([")", "]", "}"].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (value[start] === e.key && start === end) {
        e.preventDefault();
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 1;
          syncCursor(el);
        });
        return;
      }
    }

    if (e.key === "Enter") {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const indentMatch = currentLine.match(/^\s*/);
      const indent = indentMatch ? indentMatch[0] : "";
      const prevChar = value[start - 1];
      const nextChar = value[start];
      const expands = (prevChar === "{" && nextChar === "}") || (prevChar === "[" && nextChar === "]") || (prevChar === "(" && nextChar === ")");
      if (expands) {
        e.preventDefault();
        const next = value.slice(0, start) + "\n" + indent + "  " + "\n" + indent + value.slice(end);
        updateActiveCode(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 1 + indent.length + 2;
          syncCursor(el);
        });
        return;
      }
      if (indent || prevChar === "{" || prevChar === "[" || prevChar === "(") {
        e.preventDefault();
        const extra = prevChar === "{" || prevChar === "[" || prevChar === "(" ? "  " : "";
        const next = value.slice(0, start) + "\n" + indent + extra + value.slice(end);
        updateActiveCode(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + 1 + indent.length + extra.length;
          syncCursor(el);
        });
        return;
      }
    }

    if (e.key === "Backspace" && start === end && start > 0) {
      const prev = value[start - 1];
      const next = value[start];
      const pairMap = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };
      if (pairMap[prev] === next) {
        e.preventDefault();
        const nextValue = value.slice(0, start - 1) + value.slice(start + 1);
        updateActiveCode(nextValue);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start - 1;
          syncCursor(el);
        });
      }
    }
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const lang = detectLanguage(file.name);
        setTabs((prev) =>
          prev.map((t) =>
            t.id === activeFile.id ? { ...t, filename: file.name, code: reader.result, language: lang } : t,
          ),
        );
        setError("");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleNewTab() {
    const lang = LANGUAGES.find((l) => l.id === (activeFile?.language || "javascript")) || LANGUAGES[0];
    const next = makeTab(`untitled${lang.ext}`, "", lang.id);
    setTabs((prev) => [...prev, next]);
    setActiveTabId(next.id);
    setError("");
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  function handleCloseTab(id) {
    setTabs((prev) => {
      if (prev.length === 1) {
        const lang = LANGUAGES.find((l) => l.id === (activeFile?.language || "javascript")) || LANGUAGES[0];
        const fresh = makeTab(`main${lang.ext}`, TEMPLATES[lang.id] || "", lang.id);
        setActiveTabId(fresh.id);
        return [fresh];
      }
      const idx = prev.findIndex((t) => t.id === id);
      const nextTabs = prev.filter((t) => t.id !== id);
      if (activeTabId === id) {
        const nextActive = nextTabs[Math.max(0, idx - 1)] || nextTabs[0];
        setActiveTabId(nextActive.id);
      }
      return nextTabs;
    });
  }

  function copyText(text) {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  const theme = dark
    ? {
        app: "bg-[#1e1e1e] text-[#cccccc]",
        titlebar: "bg-[#2d2d2d] text-[#cccccc]",
        editor: "bg-[#1e1e1e]",
        panel: "bg-[#1e1e1e]",
        panelHeader: "bg-[#252526]",
        muted: "text-[#9a9a9a]",
        tabActive: "bg-[#1e1e1e] text-[#ffffff]",
        tabIdle: "bg-[#2a2a2a] text-[#9a9a9a] hover:text-[#e0e0e0]",
        gutter: "text-[#6e7681]",
        gutterActive: "text-[#cccccc]",
        status: "bg-[#0e639c] text-white",
        statusIdle: "bg-[#2d2d2d] text-[#cccccc]",
        button: "bg-[#0e639c] hover:bg-[#1177bb] text-white",
        buttonSecondary: "bg-[#3a3a3a] hover:bg-[#454545] text-[#e6e6e6]",
        ghost: "text-[#d0d0d0] hover:text-white",
        issue: "bg-[#252526]",
        ok: "text-[#89d185]",
        setupCard: "bg-[#252526]",
        setupInput: "bg-[#3a3a3a] text-[#e6e6e6]",
        soft: "bg-[#2a2a2a]",
        divider: "bg-[#2a2a2a]",
      }
    : {
        app: "bg-[#f3f3f3] text-[#333333]",
        titlebar: "bg-[#e6e6e6] text-[#333333]",
        editor: "bg-[#ffffff]",
        panel: "bg-[#ffffff]",
        panelHeader: "bg-[#f3f3f3]",
        muted: "text-[#6e6e6e]",
        tabActive: "bg-[#ffffff] text-[#1f1f1f]",
        tabIdle: "bg-[#ececec] text-[#6e6e6e] hover:text-[#333333]",
        gutter: "text-[#a0a0a0]",
        gutterActive: "text-[#333333]",
        status: "bg-[#005fb8] text-white",
        statusIdle: "bg-[#e5e5e5] text-[#444444]",
        button: "bg-[#005fb8] hover:bg-[#1a72c9] text-white",
        buttonSecondary: "bg-[#e2e2e2] hover:bg-[#d8d8d8] text-[#222222]",
        ghost: "text-[#444444] hover:text-[#111111]",
        issue: "bg-[#f5f5f5]",
        ok: "text-[#2f7d32]",
        setupCard: "bg-[#ffffff]",
        setupInput: "bg-[#efefef] text-[#222222]",
        soft: "bg-[#ebebeb]",
        divider: "bg-[#e5e5e5]",
      };

  const issues = report?.issues || [];

  // Landing page: choose language + filename before showing editor
  if (!setupDone) {
    const selected = LANGUAGES.find((l) => l.id === setupLang) || LANGUAGES[0];
    const previewName = filenameWithExt(setupName || "main", selected.ext);
    return (
      <div className={`min-h-screen w-full flex flex-col ${theme.app}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
        <header className={`h-16 px-5 sm:px-6 ${theme.titlebar} flex items-center justify-between gap-4 shrink-0`}>
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[22px] sm:text-[24px] font-semibold tracking-tight">ByteReview</span>
            <span className={`text-sm ${theme.muted} hidden sm:inline`}>Code Analyzer</span>
          </div>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm ${theme.buttonSecondary} transition cursor-pointer`}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            <span>{dark ? "Light mode" : "Dark mode"}</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-5xl">
            <div className="max-w-2xl mb-8">
              <p className={`text-sm mb-2 ${theme.muted}`}>Start a review</p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3" style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' }}>
                Choose a language to analyze
              </h1>
              <p className={`text-base ${theme.muted}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' }}>
                Pick a file type, name your file, then paste code and get AI feedback.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
              {LANGUAGES.map((l) => {
                const active = setupLang === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSetupLang(l.id)}
                    className={`flex items-center gap-3 p-4 rounded-xl text-left transition cursor-pointer ${
                      active
                        ? (dark ? "bg-[#094771] text-white" : "bg-[#dceeff] text-[#0f1720]")
                        : (dark ? "bg-[#252526] hover:bg-[#2f2f30] text-[#e5e5e5]" : "bg-[#ffffff] hover:bg-[#f7f7f7] text-[#222222]")
                    }`}
                    title={l.label}
                  >
                    <LanguageIcon lang={l} size={42} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{l.label}</div>
                      <div className={`text-xs ${active ? (dark ? "text-[#d7eaff]" : "text-[#35516b]") : theme.muted}`}>{l.ext}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`rounded-xl ${theme.setupCard} p-5 sm:p-6`}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <label className={`block text-sm mb-2 ${theme.muted}`}>File name</label>
                  <div className={`flex items-center rounded-lg ${theme.setupInput} px-3 h-12`}>
                    <input
                      value={setupName}
                      onChange={(e) => setSetupName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") startEditor(); }}
                      placeholder="main"
                      className="w-full bg-transparent outline-none text-base font-mono"
                      spellCheck={false}
                      autoFocus
                    />
                    <span className={`ml-2 text-sm font-mono ${theme.muted}`}>{selected.ext}</span>
                  </div>
                  <div className={`mt-2 text-sm ${theme.muted}`}>
                    File: <span className={dark ? "text-[#e5e5e5]" : "text-[#222222]"}>{previewName}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startEditor()}
                  className={`h-12 px-6 rounded-lg text-sm font-semibold transition cursor-pointer ${theme.button} shrink-0 sm:mt-7`}
                >
                  Open editor
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className={`h-12 px-5 flex items-center justify-center shrink-0`}>
          <a
            href="https://quibblebyte.com/"
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 text-sm ${theme.muted} hover:opacity-80 transition`}
            title="QuibbleByte"
          >
            <span>Product by QuibbleByte</span>
            <ArrowLinkIcon />
          </a>
        </footer>
      </div>
    );
  }
  return (
    <div className={`h-screen w-full flex flex-col overflow-hidden ${theme.app}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif' }}>
      {/* Title bar */}
      <header className={`h-16 px-4 sm:px-5 ${theme.titlebar} flex items-center justify-between gap-4 shrink-0`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[22px] sm:text-[24px] font-semibold tracking-tight">ByteReview</span>
          <span className={`text-sm ${theme.muted} hidden sm:inline`}>Code Analyzer</span>
          <span className={`text-sm ${theme.muted} hidden lg:inline truncate`}>{filename}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.jsx,.ts,.tsx,.py,.go,.rs,.java,.c,.cpp,.cs,.php,.rb,.sql,.html,.css,.json,.sh,.kt,.swift,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`px-4 py-2.5 rounded-md text-sm ${theme.buttonSecondary} transition cursor-pointer`}
            title="Open file"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm ${theme.buttonSecondary} transition cursor-pointer`}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
            <span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span>
          </button>
          <button
            type="button"
            onClick={reviewCode}
            disabled={loading}
            className={`px-5 py-2.5 rounded-md text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${theme.button}`}
            title="Analyze code (Ctrl+Enter)"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>
      </header>

      {/* Main workbench */}
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Editor */}
        <section className={`min-h-[280px] flex flex-col ${theme.editor}`}>
          {/* Tabs */}
          <div className={`h-10 flex items-end ${dark ? "bg-[#252526]" : "bg-[#f3f3f3]"} overflow-x-auto`}>
            {tabs.map((tab) => {
              const isActive = tab.id === activeFile?.id;
              return (
                <div
                  key={tab.id}
                  className={`group h-10 px-4 inline-flex items-center gap-2 text-[13px] font-mono cursor-pointer shrink-0 ${
                    isActive ? theme.tabActive : theme.tabIdle
                  }`}
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setError("");
                  }}
                  title={tab.filename}
                >
                  <span className="truncate max-w-[180px]">{tab.filename}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseTab(tab.id);
                    }}
                    className={`text-[14px] leading-none px-1 rounded ${isActive ? "opacity-80" : "opacity-0 group-hover:opacity-70"} hover:bg-black/10 dark:hover:bg-white/10 transition`}
                    title="Close tab"
                    aria-label={`Close ${tab.filename}`}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleNewTab}
              className={`h-10 px-4 text-base ${theme.muted} hover:text-inherit cursor-pointer shrink-0`}
              title="New tab"
            >
              +
            </button>
          </div>

          {/* Editor body */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className={`select-none overflow-hidden py-3 pl-3 pr-3 text-right font-mono text-[13px] leading-[22px] ${dark ? "bg-[#1e1e1e]" : "bg-[#ffffff]"} ${theme.gutter}`}
              style={{ minWidth: "52px" }}
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i + 1} className={cursorPos.ln === i + 1 ? theme.gutterActive : ""}>
                  {i + 1}
                </div>
              ))}
            </div>

            <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
              <pre
                ref={highlightRef}
                aria-hidden="true"
                className={`code-highlight ${dark ? "code-theme-dark bg-[#1e1e1e]" : "code-theme-light bg-[#ffffff]"} absolute inset-0 m-0 py-3 pr-4 pl-1 text-[13px] leading-[22px] overflow-auto whitespace-pre pointer-events-none`}
                style={{ fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, "Courier New", monospace' }}
                dangerouslySetInnerHTML={{ __html: highlighted + "\n" }}
              />
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => {
                  updateActiveCode(e.target.value);
                  syncCursor(e.currentTarget);
                }}
                onClick={(e) => syncCursor(e.currentTarget)}
                onKeyUp={(e) => syncCursor(e.currentTarget)}
                onKeyDown={handleEditorKeyDown}
                onScroll={(e) => syncScroll(e.currentTarget)}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className="code-input absolute inset-0 w-full h-full resize-none m-0 py-3 pr-4 pl-1 text-[13px] leading-[22px] focus:outline-none whitespace-pre overflow-auto bg-transparent"
                style={{ fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, "Courier New", monospace', color: "transparent", caretColor: dark ? "#d4d4d4" : "#1f1f1f" }}
              />
            </div>
          </div>

          {/* Editor footer */}
          <div className={`h-9 px-4 ${dark ? "bg-[#1e1e1e]" : "bg-[#ffffff]"} flex items-center justify-between gap-3 text-[12px] ${theme.muted}`}>
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0">File</span>
                <input
                  value={filename}
                  onChange={(e) => updateActiveName(e.target.value)}
                  className={`bg-transparent outline-none min-w-0 w-32 sm:w-48 ${dark ? "text-[#cccccc]" : "text-[#333333]"} font-mono`}
                  spellCheck={false}
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline">Language</span>
                <select
                  value={language}
                  onChange={(e) => changeActiveLanguage(e.target.value)}
                  className={`bg-transparent outline-none cursor-pointer ${dark ? "text-[#cccccc]" : "text-[#333333]"}`}
                  style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' }}
                  title="Language"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id} className={dark ? "bg-[#252526] text-[#cccccc]" : "bg-white text-[#333333]"}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline">UTF-8</span>
            </div>
          </div>
        </section>

        {/* Analysis panel */}
        <section className={`min-h-[260px] flex flex-col ${theme.panel} ${dark ? "bg-[#1b1b1b]" : "bg-[#fbfbfb]"}`}>
          <div className={`h-10 px-4 ${theme.panelHeader} flex items-center justify-between gap-3`}>
            <div className="flex items-center gap-3 text-[13px]">
              <span className={dark ? "text-[#e6e6e6]" : "text-[#222222]"} style={{ fontWeight: 600 }}>AI Review</span>
              {report?.score !== undefined && (
                <span className={theme.muted}>Score: {report.score}/100</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              {report?.correctedCode?.trim() && (
                <button
                  type="button"
                  onClick={() => copyText(report.correctedCode.trim())}
                  className={`px-3 py-1.5 rounded-md ${theme.buttonSecondary} cursor-pointer transition`}
                  title="Copy corrected code"
                >
                  {copied ? "Copied" : "Copy fix"}
                </button>
              )}
              {report?.correctedCode?.trim() && (
                <button
                  type="button"
                  onClick={() => updateActiveCode(report.correctedCode.trim())}
                  className={`px-3 py-1.5 rounded-md ${theme.buttonSecondary} cursor-pointer transition`}
                  title="Apply corrected code to editor"
                >
                  Apply fix
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 font-mono text-[12px] leading-relaxed">
            {error && (
              <div className={`mb-4 rounded-lg px-4 py-3 ${dark ? "bg-[#3a1d1d] text-[#f2b8b5]" : "bg-[#fdeaea] text-[#b42318]"}`}>
                <div className="flex items-start justify-between gap-3">
                  <span style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' }}>{error}</span>
                  <button type="button" onClick={reviewCode} className="underline cursor-pointer shrink-0">
                    Retry
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className={`space-y-2 ${theme.muted}`}>
                <div style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "14px", color: dark ? "#e0e0e0" : "#333333" }}>
                  Analyzing {filename}...
                </div>
                <div style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' }}>
                  Checking for bugs, security issues, and code quality.
                </div>
              </div>
            ) : report ? (
              <div className="space-y-4">
                {report.summary && (
                  <div className={`pb-4 ${dark ? "border-b border-[#2e2e2e]" : "border-b border-[#ececec]"}`}>
                    <div className={`text-[11px] uppercase tracking-wide mb-2 ${theme.muted}`}>Summary</div>
                    <p className={dark ? "text-[#d4d4d4]" : "text-[#333333]"} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "13px", lineHeight: "1.6" }}>
                      {report.summary}
                    </p>
                  </div>
                )}

                <div>
                  <div className={`text-[11px] uppercase tracking-wide mb-3 ${theme.muted}`}>
                    Issues {issues.length > 0 ? `(${issues.length})` : ""}
                  </div>

                  {issues.length === 0 ? (
                    <div className={theme.ok} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "13px" }}>
                      No issues found.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {issues.map((issue, idx) => (
                        <div key={`${issue.id || "issue"}-${idx}`} className={`rounded-lg px-4 py-3 ${theme.issue}`}>
                          <div className="flex items-start gap-2.5">
                            <SeverityIcon severity={issue.severity} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                <span className={dark ? "text-[#f0f0f0]" : "text-[#1f1f1f]"} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontWeight: 600, fontSize: "13px" }}>
                                  {issue.title || "Issue"}
                                </span>
                                <span className={`text-[11px] ${theme.muted}`}>
                                  {issue.severity || "INFO"}{issue.location ? ` · ${issue.location}` : ""}
                                </span>
                              </div>
                              {issue.problem && (
                                <p className={`mt-1.5 ${theme.muted}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "12px", lineHeight: "1.6" }}>
                                  {issue.problem}
                                </p>
                              )}
                              {issue.fix && (
                                <p className={`mt-1.5 ${theme.ok}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "12px", lineHeight: "1.6" }}>
                                  Fix: {issue.fix}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {report.correctedCode?.trim() && (
                  <div className="pt-2">
                    <div className={`text-[11px] uppercase tracking-wide mb-2 ${theme.muted}`}>Suggested code</div>
                    <pre className={`rounded-lg p-3 overflow-auto text-[12px] leading-[20px] ${dark ? "bg-[#161616] text-[#d4d4d4]" : "bg-[#f2f2f2] text-[#1f1f1f]"}`} style={{ fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, "Courier New", monospace' }}>
                      {report.correctedCode.trim()}
                    </pre>
                  </div>
                )}
              </div>
            ) : fallbackText ? (
              <pre className="whitespace-pre-wrap" style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "13px" }}>{fallbackText}</pre>
            ) : (
              <div className="h-full min-h-[180px] flex items-center justify-center text-center px-6">
                <div>
                  <p className={`${dark ? "text-[#d8d8d8]" : "text-[#333333]"}`} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "15px", marginBottom: "8px" }}>
                    Ready to analyze your code
                  </p>
                  <p className={theme.muted} style={{ fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', fontSize: "13px", lineHeight: "1.6" }}>
                    Click <span className={dark ? "text-[#e6e6e6]" : "text-[#222222]"}>Analyze</span> (or press Ctrl+Enter) and the AI review will appear here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Status bar */}
      <footer className={`h-8 px-4 text-[11px] flex items-center justify-between gap-3 shrink-0 ${loading ? theme.status : theme.statusIdle}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span>{loading ? "Analyzing..." : error ? "Error" : "Ready"}</span>
          <span className="truncate hidden sm:inline">{filename}</span>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <a
            href="https://quibblebyte.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:opacity-80 transition"
            title="QuibbleByte"
          >
            <span>Product by QuibbleByte</span>
            <ArrowLinkIcon />
          </a>
          <span className="hidden sm:inline">Ln {cursorPos.ln}, Col {cursorPos.col}</span>
          <span className="hidden md:inline">{LANGUAGES.find((l) => l.id === language)?.label || "Plain Text"}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
