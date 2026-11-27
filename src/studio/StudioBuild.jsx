import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import { buildTopics } from './content';

function CodeBlock({ title, code }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyCode = async () => {
    // Clipboard is blocked in some browsers until the page is focused or on HTTPS.
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      /* nothing sensible to show; the code can still be selected by hand */
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-studio-line bg-[#221311]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pl-4 pr-2">
        <span className="truncate font-mono text-xs text-[#e3a79d]">{title}</span>
        <button
          type="button"
          onClick={copyCode}
          aria-label={`Copy ${title}`}
          title={copied ? 'Copied' : 'Copy code'}
          className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-md text-[#c99b92] transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-[#ffe9e3]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function GuideBody({ guide }) {
  return (
    <>
      <p className="max-w-2xl leading-relaxed text-studio-muted">{guide.intro}</p>

      <h2 className="mt-10 text-xl font-bold">Steps</h2>
      <ol className="mt-4 space-y-3">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-studio-accent text-xs font-bold text-white">
              {index + 1}
            </span>
            <p className="pt-0.5 text-sm leading-relaxed text-studio-text">{step}</p>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 text-xl font-bold">Folder structure</h2>
      <div className="mt-4">
        <CodeBlock title={guide.folder} code={guide.structure} />
      </div>

      <h2 className="mt-10 text-xl font-bold">Setup commands</h2>
      <div className="mt-4">
        <CodeBlock title="terminal" code={guide.commands} />
      </div>

      <h2 className="mt-10 text-xl font-bold">{guide.file}</h2>
      <div className="mt-4">
        <CodeBlock title={guide.file} code={guide.code} />
      </div>

      <h2 className="mt-10 text-xl font-bold">Supporting files</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <CodeBlock title=".env" code={guide.env} />
        <CodeBlock title="requirements.txt" code={guide.requirements} />
      </div>

      <p className="mt-8 rounded-2xl border border-studio-line bg-white/70 p-4 text-sm leading-relaxed text-studio-muted">
        {guide.note}
      </p>
    </>
  );
}

export default function StudioBuild() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active]);

  const topic = active === null ? null : buildTopics[active];

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <p className="text-sm font-medium uppercase tracking-wide text-studio-accent">Build</p>
      <h1 className="mt-1 text-3xl font-bold md:text-4xl">System design, one topic at a time</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-studio-muted">
        Each card opens the full walkthrough — steps, folder structure and the complete code.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {buildTopics.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActive(index)}
            className="group flex flex-col items-start gap-3 rounded-2xl border border-studio-line bg-white/70 p-5 text-left shadow-sm transition-colors hover:border-studio-accent"
          >
            <span className="rounded-full bg-studio-accent/10 px-2.5 py-0.5 text-xs font-medium text-studio-accent">
              System design
            </span>
            <span className="text-lg font-bold leading-snug">{item.title}</span>
            <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-studio-accent">
              Open guide
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        ))}
      </div>

      {topic &&
        createPortal(
          // Portal so the overlay sits above the studio header, not inside main's stacking context.
          <div
            role="dialog"
            aria-modal="true"
            aria-label={topic.title}
            className="fixed inset-0 z-50 overflow-y-auto bg-studio-bg"
          >
            <div className="sticky top-0 z-10 border-b border-studio-line bg-studio-bg">
              <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-6">
                <p className="truncate text-sm font-semibold sm:text-base">{topic.title}</p>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Close guide"
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-studio-line bg-white text-studio-text transition-colors hover:border-studio-accent hover:text-studio-accent"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <article className="mx-auto max-w-4xl px-6 pb-20 pt-8">
              <GuideBody guide={topic} />
            </article>
          </div>,
          document.body,
        )}
    </div>
  );
}
