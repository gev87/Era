import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

/**
 * Minimal stand-in for the chat screen. The spec doesn't require building chat —
 * this page exists only to demonstrate that the global status bar floats over
 * any screen while generations are active.
 */
export function HomePage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15">
        <Sparkles className="h-7 w-7 text-accent" />
      </div>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
        ERA2 — один доступ к 90+ нейросетям
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Это заглушка экрана чата. Пока идут генерации, плавающий индикатор виден
        поверх любого экрана — нажмите на него или на кнопку ниже, чтобы открыть очередь.
      </p>
      <Link
        to="/queue"
        className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white shadow-sm shadow-accent/20 transition-colors hover:bg-accent-hover"
      >
        Открыть очередь
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
