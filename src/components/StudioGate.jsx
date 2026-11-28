import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setStudioToken } from '../studio/studioApi';

const LOCK_KEY = 'studio-gate';
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 3;

function readGate() {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY)) || {};
  } catch {
    return {};
  }
}

function isLocked() {
  return (readGate().until || 0) > Date.now();
}

function registerFailure() {
  const now = Date.now();
  const fails = (readGate().fails || []).filter((time) => now - time < WINDOW_MS);
  fails.push(now);
  localStorage.setItem(
    LOCK_KEY,
    JSON.stringify({ fails, until: fails.length >= MAX_FAILS ? now + WINDOW_MS : 0 }),
  );
}

// No feedback on a wrong code is intentional: the holder just disappears.
export default function StudioGate() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [digits, setDigits] = useState(['', '', '', '']);
  const wrapper = useRef(null);
  const inputs = useRef([]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!wrapper.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    inputs.current[0]?.focus();
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    setDigits(['', '', '', '']);
  };

  const submit = async (pin) => {
    let data;
    try {
      const res = await fetch('/api/studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pin }),
      });
      data = await res.json();
      if (!res.ok || data.ok !== true) data = null;
    } catch {
      data = null;
    }

    if (data) {
      setStudioToken(data.token);
      navigate('/studio');
      return;
    }

    registerFailure();
    close();
  };

  const changeDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < 3) inputs.current[index + 1]?.focus();
    if (next.every(Boolean)) submit(next.join(''));
  };

  const onKeyDown = (index, event) => {
    if (event.key === 'Escape') close();
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <span ref={wrapper} className="relative inline-flex items-center">
      <button
        type="button"
        aria-label="Studio access"
        onClick={() => {
          if (isLocked()) return;
          setOpen((value) => !value);
        }}
        className="w-6 h-6 border-0 bg-transparent p-0"
      />
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 flex gap-1.5 rounded-xl bg-black p-2 shadow-xl">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              value={digit}
              onChange={(event) => changeDigit(index, event.target.value)}
              onKeyDown={(event) => onKeyDown(index, event)}
              inputMode="numeric"
              autoComplete="off"
              aria-label={`Passcode digit ${index + 1}`}
              className="h-10 w-9 rounded-md border border-neutral-700 bg-neutral-900 text-center text-lg text-white outline-none focus:border-neutral-400"
            />
          ))}
        </div>
      )}
    </span>
  );
}