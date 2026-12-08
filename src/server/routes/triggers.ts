import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { ensureNotebookPost, runDaily, todayUtc } from '../core/post';

export const triggers = new Hono();

// On install: the notebook post and the first night.
triggers.post('/on-app-install', async (c) => {
  try {
    await ensureNotebookPost();
    const { progress } = await runDaily(todayUtc());
    return c.json<TriggerResponse>({ status: 'success', message: `Night ${progress.day} is open` }, 200);
  } catch (error) {
    console.error(`Install failed: ${String(error)}`);
    return c.json<TriggerResponse>({ status: 'error', message: 'Could not open the first night' }, 400);
  }
});
