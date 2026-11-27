import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { studioHome } from './content';
import asthaShot from '../assets/astha-preview.jpg';
import studioShot from '../assets/studio-profile.jpg';

function useTypingEffect(phrases) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const phrase = phrases[phraseIndex];
    let delay;
    let nextText = displayText;
    let nextDeleting = isDeleting;
    let nextIndex = phraseIndex;

    if (!isDeleting && displayText === phrase) {
      delay = 1800;
      nextDeleting = true;
    } else if (isDeleting && displayText === '') {
      delay = 0;
      nextDeleting = false;
      nextIndex = (phraseIndex + 1) % phrases.length;
    } else {
      delay = isDeleting ? 40 : 80;
      nextText = isDeleting
        ? phrase.slice(0, displayText.length - 1)
        : phrase.slice(0, displayText.length + 1);
    }

    const tick = setTimeout(() => {
      setDisplayText(nextText);
      setIsDeleting(nextDeleting);
      setPhraseIndex(nextIndex);
    }, delay);
    return () => clearTimeout(tick);
  }, [displayText, isDeleting, phraseIndex, phrases]);

  return displayText;
}

export default function StudioHome() {
  const typedText = useTypingEffect(studioHome.phrases);
  const { instagram, astha } = studioHome;

  return (
    <>
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-[320px_1fr] lg:gap-16">
          <div className="mx-auto w-full max-w-[320px]">
            <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-[0_25px_70px_-35px_rgba(185,28,28,0.6)] ring-1 ring-studio-line">
              <img
                src={studioShot}
                alt="Pritam Bose"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </div>

          <div className="text-center lg:text-left">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-studio-accent">
              Personal space
            </p>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              It&apos;s <span className="text-studio-accent">Pritam</span>
            </h1>

            <div className="mt-4 flex h-8 items-center justify-center gap-1.5 lg:justify-start">
              <span aria-hidden="true" className="text-lg font-medium text-studio-accent-dark">
                {typedText}
              </span>
              <span aria-hidden="true" className="h-6 w-0.5 animate-pulse bg-studio-accent" />
              <span className="sr-only">{studioHome.phrases.join(', ')}</span>
            </div>

            <p className="mt-4 max-w-xl leading-relaxed text-studio-muted">
              I am putting my knowledge here. Feel free to use it as you want. Follow me on
              Instagram{' '}
              <a
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-studio-accent hover:underline"
              >
                {instagram.label}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-studio-line bg-white/60">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-studio-accent">
                Live work
              </p>
              <h2 className="mt-1 text-2xl font-bold md:text-3xl">{astha.name}</h2>
              <p className="mt-1 text-studio-muted">{astha.blurb}</p>
            </div>
            <a
              href={astha.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-studio-accent hover:underline"
            >
              Visit asthaprovides.in
              <ExternalLink size={14} />
            </a>
          </div>

          <a
            href={astha.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block overflow-hidden rounded-2xl border border-studio-line bg-white shadow-xl shadow-red-900/10"
          >
            <div className="flex items-center gap-1.5 border-b border-studio-line bg-studio-bg px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-red-200" />
              <span className="h-2.5 w-2.5 rounded-full bg-red-100" />
              <span className="ml-2 truncate text-xs text-studio-muted">asthaprovides.in</span>
            </div>
            <img
              src={asthaShot}
              alt={`${astha.name} homepage`}
              className="w-full transition-transform duration-500 group-hover:scale-[1.01]"
            />
          </a>
        </div>
      </section>
    </>
  );
}