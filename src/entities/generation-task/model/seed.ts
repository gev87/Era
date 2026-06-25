import type { GenType, GenerationTask } from './types';

/**
 * How long each task type "takes" to generate (ms). Video/audio are noticeably
 * slower than text/image. Shared by the seed and the engine (for new / retried
 * tasks) so timing stays consistent — this is domain knowledge about the models.
 */
export const DURATION_RANGES_MS: Record<GenType, readonly [number, number]> = {
  text: [5_000, 9_000],
  image: [8_000, 14_000],
  audio: [16_000, 26_000],
  video: [22_000, 38_000],
};

/** Credit cost ranges per type. */
export const CREDIT_RANGES: Record<GenType, readonly [number, number]> = {
  text: [2, 8],
  image: [8, 20],
  audio: [18, 40],
  video: [60, 140],
};

const randInt = (min: number, max: number) =>
  Math.floor(min + Math.random() * (max - min + 1));

export const pickDurationMs = (type: GenType): number => {
  const [min, max] = DURATION_RANGES_MS[type];
  return randInt(min, max);
};

export const pickCredits = (type: GenType): number => {
  const [min, max] = CREDIT_RANGES[type];
  return randInt(min, max);
};

/** A few representative model names per type. */
export const MODELS_BY_TYPE: Record<GenType, readonly string[]> = {
  text: ['GPT-5', 'Claude Opus 4.8', 'Llama 4 405B'],
  image: ['FLUX 1.1 Pro', 'Midjourney v7', 'SDXL Turbo'],
  video: ['Sora 2', 'Kling 2.0', 'Runway Gen-4'],
  audio: ['Suno v4', 'ElevenLabs v3', 'Udio 1.5'],
};

let counter = 0;
const id = () => `task_${(counter++).toString(36)}_${randInt(1000, 9999)}`;

type SeedSpec = Pick<GenerationTask, 'type' | 'prompt' | 'model'> &
  Partial<Pick<GenerationTask, 'status' | 'progress' | 'error' | 'credits'>>;

const SPECS: SeedSpec[] = [
  {
    type: 'image',
    model: 'FLUX 1.1 Pro',
    status: 'running',
    progress: 42,
    prompt: 'Кинематографичный портрет лисы в неоновом мегаполисе, дождь, отражения, 85mm',
  },
  {
    type: 'text',
    model: 'Claude Opus 4.8',
    status: 'running',
    progress: 71,
    prompt: 'Напиши лендинг для агрегатора нейросетей: оффер, 3 буллета, CTA',
  },
  {
    type: 'video',
    model: 'Sora 2',
    status: 'queued',
    prompt: 'Таймлапс распускающегося цветка, макросъёмка, мягкий свет, 6 секунд',
  },
  {
    type: 'image',
    model: 'Midjourney v7',
    status: 'queued',
    prompt: 'Изометричная иллюстрация уютной кофейни, пастельные тона',
  },
  {
    type: 'audio',
    model: 'Suno v4',
    status: 'queued',
    prompt: 'Лоу-фай хип-хоп бит, 90 BPM, тёплый винил, дождь за окном',
  },
  {
    type: 'text',
    model: 'GPT-5',
    status: 'queued',
    prompt: 'Составь план статьи про feature-sliced design с примерами',
  },
  {
    type: 'image',
    model: 'SDXL Turbo',
    status: 'done',
    progress: 100,
    prompt: 'Минималистичный логотип горного озера, плоский вектор',
  },
  {
    type: 'text',
    model: 'Llama 4 405B',
    status: 'done',
    progress: 100,
    prompt: 'Переведи техническую документацию на английский, сохрани markdown',
  },
  {
    type: 'video',
    model: 'Kling 2.0',
    status: 'done',
    progress: 100,
    prompt: 'Дрон облетает заснеженную горную вершину на рассвете',
  },
  {
    type: 'image',
    model: 'FLUX 1.1 Pro',
    status: 'failed',
    progress: 38,
    error: 'Модель временно недоступна',
    prompt: 'Гиперреалистичная капля воды на лепестке розы, студийный свет',
  },
  {
    type: 'audio',
    model: 'ElevenLabs v3',
    status: 'canceled',
    progress: 24,
    prompt: 'Озвучка рекламного ролика, мужской голос, уверенный тон',
  },
];

/**
 * Build the starting dataset (8–12 tasks across statuses) so the screen is
 * "alive" on first load. `createdAt` is spread into the recent past so FIFO
 * ordering and "newest/oldest" sorting are meaningful.
 */
export function createSeed(now: number = Date.now()): GenerationTask[] {
  return SPECS.map((spec, index) => {
    const status = spec.status ?? 'queued';
    // Oldest first → larger offset for earlier items in the list.
    const createdAt = now - (SPECS.length - index) * 45_000 - randInt(0, 20_000);
    const isTerminal = status === 'done' || status === 'failed' || status === 'canceled';
    return {
      id: id(),
      type: spec.type,
      prompt: spec.prompt,
      model: spec.model,
      status,
      progress: spec.progress ?? (status === 'done' ? 100 : 0),
      createdAt,
      startedAt: status === 'queued' ? undefined : createdAt + 5_000,
      finishedAt: isTerminal ? createdAt + 20_000 : undefined,
      durationMs: pickDurationMs(spec.type),
      credits: spec.credits ?? pickCredits(spec.type),
      error: spec.error,
    } satisfies GenerationTask;
  });
}
