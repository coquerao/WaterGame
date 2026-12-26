/**
 * Words that always fit: whatever is watched gets smaller letters when its line is too long for its place, on every screen and after every change.
 * The element needs `white-space: nowrap` and `min-width: 0`.
 */
const SMALLEST = 0.55;

export function fit(element) {
  element.style.fontSize = '';
  const { clientWidth: room, scrollWidth: need } = element;
  if (room && need > room) element.style.fontSize = `${parseFloat(getComputedStyle(element).fontSize) * Math.max(SMALLEST, (room - 1) / need)}px`;
}

const widths = new WeakMap();
const watcher = globalThis.ResizeObserver && new ResizeObserver((entries) => {
  for (const { target, contentRect: { width } } of entries) {
    if (widths.get(target) === width) continue; // only its height changed: that was us
    widths.set(target, width);
    fit(target);
  }
});

/** @returns the element, so it can be used while building */
export function fitting(element) {
  watcher?.observe(element);
  return element;
}
