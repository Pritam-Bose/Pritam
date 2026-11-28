import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { clearStudio, loadStudio } from './studioApi';
import StudioHome from './StudioHome';
import StudioBuild from './StudioBuild';
import StudioPython from './StudioPython';
import StudioQs from './StudioQs';

const links = [
  { label: 'Home', to: '/studio', end: true },
  { label: 'Build', to: '/studio/build' },
  { label: 'Python', to: '/studio/python' },
  { label: 'QS', to: '/studio/qs' },
];

const diamonds = [
  { size: 140, top: '10%', left: '5%', delay: '0s', duration: '26s' },
  { size: 90, top: '70%', left: '12%', delay: '-6s', duration: '32s' },
  { size: 180, top: '16%', left: '78%', delay: '-12s', duration: '38s' },
  { size: 70, top: '58%', left: '86%', delay: '-3s', duration: '24s' },
  { size: 110, top: '84%', left: '55%', delay: '-9s', duration: '30s' },
  { size: 60, top: '38%', left: '42%', delay: '-15s', duration: '28s' },
];

const navClass = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-studio-accent' : 'text-studio-muted hover:text-studio-accent'
  }`;

export default function StudioApp() {
  const [studio, setStudio] = useState(null);
  const [checked, setChecked] = useState(false);
  const leaveTimer = useRef();

  useEffect(() => {
    clearTimeout(leaveTimer.current);
    let alive = true;
    // The passcode token lives in memory; the server checks it on this one request.
    loadStudio().then((data) => {
      if (!alive) return;
      setStudio(data.ok ? data : null);
      setChecked(true);
    });
    return () => {
      alive = false;
      // Deferred so StrictMode's instant remount doesn't wipe a fresh login.
      leaveTimer.current = setTimeout(clearStudio, 0);
    };
  }, []);

  if (!checked) return <div className="studio-mode min-h-screen bg-studio-bg" />;
  if (!studio) return <Navigate to="/" replace />;

  return (
    <div className="studio-mode min-h-screen bg-studio-bg text-studio-text flex flex-col">
      {/* Slow drifting red diamonds behind everything, replacing the blue wheels */}
      <div aria-hidden="true" className="fixed inset-0 overflow-hidden pointer-events-none">
        {diamonds.map((diamond) => (
          <span
            key={`${diamond.top}-${diamond.left}`}
            className="studio-diamond absolute rounded-[10px] border border-red-300/60 bg-red-200/25"
            style={{
              width: diamond.size,
              height: diamond.size,
              top: diamond.top,
              left: diamond.left,
              animationDelay: diamond.delay,
              animationDuration: diamond.duration,
              transform: 'rotate(45deg)',
            }}
          />
        ))}
      </div>

      <header className="sticky top-0 z-40 border-b border-studio-line bg-studio-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link to="/studio" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-studio-accent text-sm font-bold text-white">
              PB
            </span>
            <span className="font-semibold tracking-tight">Pritam Bose</span>
          </Link>
          <nav className="flex items-center gap-4 sm:gap-8">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        <Routes>
          <Route index element={<StudioHome data={studio.studioHome} />} />
          <Route path="build" element={<StudioBuild topics={studio.buildTopics} />} />
          <Route path="python" element={<StudioPython programs={studio.pythonPrograms} />} />
          <Route path="qs" element={<StudioQs />} />
          <Route path="*" element={<Navigate to="/studio" replace />} />
        </Routes>
      </main>

      <footer className="relative z-10 border-t border-studio-line py-6 text-center text-xs text-studio-muted">
        © {new Date().getFullYear()} Pritam Bose ·{' '}
        <Link to="/" className="underline underline-offset-2 hover:text-studio-accent">
          main portfolio
        </Link>
      </footer>
    </div>
  );
}