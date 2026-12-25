/** Uses the whole screen of phones that allow it. iPhones only do that for games on the Home Screen, so there it explains how. */
const isTouch = () => matchMedia('(pointer: coarse)').matches;
const isOnHomeScreen = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;

/** Only works right after a tap. */
export function fillScreen() {
  if (!isTouch() || isOnHomeScreen() || document.fullscreenElement || !document.fullscreenEnabled) return;
  document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}

export const leaveFullScreen = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };

export const screenAdvice = () => (isOnHomeScreen() || document.fullscreenEnabled ? 'Hides the browser while you play' : 'iPhone: Share, then "Add to Home Screen"');
