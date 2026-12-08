import { Hono } from 'hono';
import { runDaily, todayUtc } from '../core/post';

export const scheduler = new Hono();

// Declared in devvit.json as the "daily" task. The menu item "Open tonight's post" does the same by hand.
scheduler.post('/daily', async (c) => {
  try {
    const { created, progress } = await runDaily(todayUtc());
    console.log(`daily: created=${created} step=${progress.stepId} attempt=${progress.attempt}`);
    return c.json({ status: 'ok' }, 200);
  } catch (error) {
    console.error(`daily failed: ${String(error)}`);
    return c.json({ status: 'error' }, 500);
  }
});
