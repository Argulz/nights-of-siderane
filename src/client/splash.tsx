import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { createRoot } from 'react-dom/client';
import type { StateResponse } from '../shared/api';
import { RosetteMark, Sky, Skyline } from './art/Sky';
import { fetchState } from './game/api';
import { roadAhead } from './game/map';
import { SkyMap } from './game/SkyMap';

// The post as it sits in the feed: where the traveler stands, and one way in.
const Splash = () => {
  const [state, setState] = useState<StateResponse>();
  useEffect(() => {
    fetchState()
      .then(setState)
      .catch(() => undefined);
  }, []);

  const open = (event: MouseEvent) => {
    try {
      requestExpandedMode(event.nativeEvent, 'game');
    } catch {
      // outside Reddit (local play) there is no expanded mode: open the game page itself
      window.location.assign(`game.html${window.location.search}`);
    }
  };

  return (
    <>
      {/* outside the sliding column: a moving parent would pin the sky to its width */}
      <Sky />
      <Skyline className="pointer-events-none fixed inset-x-0 bottom-0 h-[20vw] max-h-44 min-h-28 w-full" />
      {/* the feed card has a fixed height: everything fits it, what does not fit a short card is dropped */}
      <main className="rise relative mx-auto flex h-full max-w-md flex-col items-center justify-center gap-3 overflow-hidden px-6 pb-[16vh] pt-3 text-center">
        <RosetteMark size={72} glow />
        <div>
          <h1 className="text-3xl text-brass">Nights of Siderane</h1>
          <p className="mt-1 text-base text-bone/70 [@media(max-height:520px)]:hidden">
            A lost traveler, a city that dreams in stars. Read its dreams
            together.
          </p>
        </div>
        {state && (
          <>
            <div className="[@media(max-height:430px)]:hidden">
              <SkyMap
                steps={state.steps}
                current={state.progress.stepId}
                width={320}
                height={90}
              />
            </div>
            <p className="text-base">
              {state.demo
                ? `A demo of night ${state.night.stepId}. Replay it as often as you like.`
                : `Night ${state.night.stepId}${state.night.attempt > 1 ? ', again' : ''}. ${roadAhead(state.steps, state.progress.stepId)}`}
            </p>
          </>
        )}
        <button
          type="button"
          onClick={open}
          className="sheen relative rounded-full bg-brass px-10 py-2.5 text-lg font-semibold text-night transition-transform active:scale-95"
        >
          {state?.demo ? 'Try it' : state?.outcome ? 'See tonight' : 'Play tonight'}
        </button>
      </main>
    </>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
