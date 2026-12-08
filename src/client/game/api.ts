import type {
  ArchiveGuessResponse,
  ArchivePuzzleResponse,
  ErrorResponse,
  GuessResponse,
  NotebookResponse,
  RepeatResponse,
  ShareResponse,
  StateResponse,
} from '../../shared/api';

const failure = async (res: Response): Promise<Error> => {
  const body: ErrorResponse | undefined = await res.json().catch(() => undefined);
  return new Error(body?.message ?? `The city did not answer (${res.status})`);
};

const get = async <T>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) throw await failure(res);
  return res.json();
};

const post = async <T>(url: string, body: unknown): Promise<T> => {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await failure(res);
  return res.json();
};

export const fetchState = () => get<StateResponse>('/api/state');
export const sendGuess = (answer: string[]) => post<GuessResponse>('/api/guess', { answer });
export const askRepeat = () => post<RepeatResponse>('/api/repeat', {});
export const markStoryRead = () => post<{ status: string }>('/api/story-read', {});

export const fetchArchive = (stepId: number, attempt: number, round: number) =>
  get<ArchivePuzzleResponse>(`/api/archive/${stepId}/${attempt}?round=${round}`);
export const sendArchiveGuess = (stepId: number, attempt: number, round: number, answer: string[]) =>
  post<ArchiveGuessResponse>(`/api/archive/${stepId}/${attempt}/guess?round=${round}`, { answer });

export const fetchNotebook = () => get<NotebookResponse>('/api/notebook');
export const proposeMeaning = (radicalIndex: number, meaning: string) =>
  post<{ status: string }>('/api/notebook/propose', { radicalIndex, meaning });
export const shareResult = () => post<ShareResponse>('/api/share', {});
