import {
  createContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { createSeed } from '@/entities/generation-task';
import { createQueueEngine, type QueueEngine } from './queueEngine';
import {
  initialQueueState,
  queueReducer,
  type QueueAction,
  type QueueState,
} from './queueReducer';
import { loadTasks, saveTasks } from '../lib/storage';

/** Simulated seed-load latency (§4.5). */
const INIT_DELAY_MS = 600;

interface QueueContextValue {
  state: QueueState;
  dispatch: (action: QueueAction) => void;
  /** Re-run the simulated initial load (used by the error-state retry). */
  reinitialize: () => void;
}

export const QueueContext = createContext<QueueContextValue | null>(null);

/** Force the init-error path via `?failInit` so the error state is demoable. */
function shouldFailInit(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('failInit');
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, initialQueueState);

  // Keep the freshest state reachable from the engine without re-creating it.
  const stateRef = useRef(state);
  stateRef.current = state;

  const engineRef = useRef<QueueEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = createQueueEngine({
      getState: () => stateRef.current,
      dispatch,
    });
  }

  // --- Simulated initial load (loading → ready | error) ---
  const reinitialize = useCallback(() => {
    dispatch({ type: 'INIT_START' });
    const timer = setTimeout(() => {
      if (shouldFailInit()) {
        dispatch({ type: 'INIT_ERROR' });
        return;
      }
      const stored = loadTasks();
      if (stored && stored.length > 0) {
        dispatch({ type: 'HYDRATE', tasks: stored });
      } else {
        dispatch({ type: 'INIT_SUCCESS', tasks: createSeed() });
      }
    }, INIT_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cancel = reinitialize();
    return cancel;
  }, [reinitialize]);

  // --- Engine lifecycle: run only while ready; always clean up. ---
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (state.phase === 'ready') engine.start();
    else engine.stop();
  }, [state.phase]);

  useEffect(() => {
    const engine = engineRef.current;
    return () => engine?.stop();
  }, []);

  // --- Persistence: debounced write so progress ticks don't thrash storage. ---
  useEffect(() => {
    if (state.phase !== 'ready') return;
    const timer = setTimeout(() => saveTasks(state.tasks), 800);
    return () => clearTimeout(timer);
  }, [state.tasks, state.phase]);

  return (
    <QueueContext.Provider value={{ state, dispatch, reinitialize }}>
      {children}
    </QueueContext.Provider>
  );
}
