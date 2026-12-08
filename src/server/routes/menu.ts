import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { chapter } from '../core/chapter';
import { createDemoPost, ensureNotebookPost, ensureTonightPost, runDaily, todayUtc } from '../core/post';

export const menu = new Hono();

// For visitors and judges: a walk and the trial, playable any time without touching the real road.
menu.post('/demo-posts', async (c) => {
  try {
    const walk = chapter.steps.find((s) => s.type === 'walk');
    const trial = chapter.steps.find((s) => s.type === 'trial');
    if (walk) await createDemoPost(walk.id, 'a walk');
    if (trial) await createDemoPost(trial.id, 'the trial');
    return c.json<UiResponse>({ showToast: 'Demo posts created' }, 200);
  } catch (error) {
    console.error(`Error creating demo posts: ${String(error)}`);
    return c.json<UiResponse>({ showToast: 'Could not create the demo posts' }, 400);
  }
});

// Fallback for the scheduled task: a moderator opens tonight's post by hand. Does nothing twice a day.
menu.post('/post-create', async (c) => {
  try {
    await ensureNotebookPost();
    const { created, progress } = await runDaily(todayUtc());
    // a lost post (deleted by hand, or a restart cut short) is made again for the same night
    const remade = !created && (await ensureTonightPost());
    return c.json<UiResponse>(
      { showToast: created || remade ? `Night ${progress.stepId} is open` : 'Tonight is already open' },
      200
    );
  } catch (error) {
    console.error(`Error opening the night: ${String(error)}`);
    return c.json<UiResponse>({ showToast: 'Could not open the night' }, 400);
  }
});
