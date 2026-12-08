import { useState } from 'react';

const KEY = 'siderane-hint-seen';

const seen = (): boolean => {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false; // storage can be blocked inside the Reddit frame: show the hint again
  }
};

/** A one-time hint for a first visit, instead of a rules page. Returns [visible, dismiss]. */
export const useFirstVisitHint = (): [boolean, () => void] => {
  const [visible, setVisible] = useState(() => !seen());
  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage.setItem(KEY, '1');
    } catch {
      // nothing to remember it with: it stays dismissed for this visit only
    }
  };
  return [visible, dismiss];
};
