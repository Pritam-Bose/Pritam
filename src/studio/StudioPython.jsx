import { useEffect, useState } from 'react';
import { Check, Copy, Loader2, Play } from 'lucide-react';
import { pythonPrograms } from './content';
import { runPython } from './runPython';

// Requirement: no imports, no file or system access. This is a pattern check,
// not a hardened sandbox — Pyodide itself runs inside the browser tab, so the
// worst a bypass can reach is the tab's own virtual filesystem. input() is
// allowed but only reads the sample input shown under the editor.
const BLOCKED = /(^|\n)\s*(import|from)\s+\w|\b__import__\b|\b(open|exec|eval|compile)\s*\(/;

export default function StudioPython() {
  const [active, setActive] = useState(0);
  const [code, setCode] = useState(pythonPrograms[0].code);
  const [stdin, setStdin] = useState(pythonPrograms[0].stdin ?? '');
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const selectProgram = (index) => {
    setActive(index);
    setCode(pythonPrograms[index].code);
    setStdin(pythonPrograms[index].stdin ?? '');
    setResult(null);
  };

  const copyCode = async () => {
    // Clipboard is blocked in some browsers until the page is focused or on HTTPS.
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      /* nothing sensible to show; the code can still be selected by hand */
    }
  };

  const run = async () => {
    if (BLOCKED.test(code)) {
      setResult({
        out: '',
        err: 'Imports and file/system access are disabled in this playground.',
      });
      return;
    }
    setRunning(true);
    setResult(null);
    const output = await runPython(code, stdin);
    setResult(output);
    setRunning(false);
  };

  const rows = Math.min(Math.max(code.split('\n').length, 6), 22);

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <p className="text-sm font-medium uppercase tracking-wide text-studio-accent">Python</p>
      <h1 className="mt-1 text-3xl font-bold md:text-4xl">Little Python programs</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-studio-muted">
        Pick one, edit it however you like, and run it. Execution happens entirely in your browser
        — nothing is sent to a server.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {pythonPrograms.map((program, index) => (
          <button
            key={program.title}
            type="button"
            onClick={() => selectProgram(index)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              index === active
                ? 'border-studio-accent bg-studio-accent text-white'
                : 'border-studio-line bg-white text-studio-muted hover:border-studio-accent hover:text-studio-accent'
            }`}
          >
            {program.title}
          </button>
        ))}
      </div>

      <div className="mt-6 max-w-3xl">
        <div className="overflow-hidden rounded-xl border border-studio-line bg-[#1f1210] shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#e3a79d]">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#ffd166]" />
              Python
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyCode}
                aria-label="Copy code"
                title={copied ? 'Copied' : 'Copy code'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#c99b92] transition-colors hover:bg-white/10 hover:text-white"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
              <button
                type="button"
                onClick={run}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-md bg-studio-accent px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-studio-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {running ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                {running ? 'Running…' : 'Run'}
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(event) => setCode(event.target.value)}
            aria-label="Python code"
            rows={rows}
            spellCheck={false}
            className="block w-full resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-[#ffe9e3] outline-none"
          />
        </div>

        <p className="mt-2 text-xs text-studio-muted">
          Imports and file access are blocked. input() reads the sample input, one line per call.
        </p>

        {code.includes('input(') && (
          <label className="mt-3 block">
            <span className="text-xs font-medium uppercase tracking-wide text-studio-muted">
              Sample input
            </span>
            <textarea
              value={stdin}
              onChange={(event) => setStdin(event.target.value)}
              aria-label="Sample input"
              rows={2}
              spellCheck={false}
              className="mt-1 block w-full resize-y rounded-lg border border-studio-line bg-white px-3 py-2 font-mono text-xs leading-5 outline-none focus:border-studio-accent"
            />
          </label>
        )}

        <div className="mt-4 overflow-hidden rounded-xl border border-studio-line">
          <div className="border-b border-studio-line bg-white/70 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-studio-muted">
            Output
          </div>
          <div className="max-h-64 overflow-auto bg-[#1f1210] px-4 py-3 font-mono text-[13px] leading-6 text-[#ffe9e3]">
            {running ? (
              <p className="text-[#e3a79d]">
                Starting Python… the first run downloads the runtime (~10 MB).
              </p>
            ) : result ? (
              <pre className="whitespace-pre-wrap break-words">
                {result.out}
                {!result.out && !result.err && <span className="text-[#8d6a64]">(no output)</span>}
                {result.err && <span className="text-[#ff8f80]">{result.err}</span>}
              </pre>
            ) : (
              <p className="text-[#8d6a64]">Press Run to see the output.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
