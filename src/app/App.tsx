import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom';
import { ListTree, Moon, Sun } from 'lucide-react';
import { GenerationStatusBar, QueueProvider } from '@/features/generation-queue';
import { IconButton } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { HomePage } from '@/pages/HomePage';
import { QueuePage } from '@/pages/QueuePage';

type Theme = 'dark' | 'light';

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('era2.theme');
    return stored === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    localStorage.setItem('era2.theme', theme);
  }, [theme]);

  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

function Header({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
      isActive ? 'bg-surface-2 text-text' : 'text-muted hover:text-text',
    );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold text-text">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
            E2
          </span>
          ERA2
        </Link>

        <nav className="flex items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Чат
          </NavLink>
          <NavLink to="/queue" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              <ListTree className="h-4 w-4" />
              Очередь
            </span>
          </NavLink>
          <IconButton
            label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            onClick={onToggleTheme}
            className="ml-1"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </IconButton>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  const [theme, toggleTheme] = useTheme();

  return (
    <BrowserRouter>
      {/* Single provider wraps the whole app → queue page and the global status
          bar read one and the same store. */}
      <QueueProvider>
        <div className="flex min-h-full flex-col">
          <Header theme={theme} onToggleTheme={toggleTheme} />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/queue" element={<QueuePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Mounted once, globally — floats over every screen. */}
        <GenerationStatusBar />
      </QueueProvider>
    </BrowserRouter>
  );
}
