/** Everything the game remembers between visits. A damaged save is repaired, never fatal. */
import { GAME } from '../content/names.js';
import { bestStars, countStars } from '../rules/stars.js';

const EMPTY = { results: {}, toy: 'classic', arcadeBest: 0, coins: 0, streak: 0, ducks: ['bill'], duck: 'bill', hearts: {}, cabinets: [], settings: { music: 0.8, effects: 1, tilt: false, calm: false, buzz: true, full: true }, coached: [] };

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isWords = (value) => Array.isArray(value) && value.every((name) => typeof name === 'string');
const HEALTHY = {
  results: (value) => isObject(value) && Object.values(value).every((result) => isObject(result?.stars) && Number.isFinite(result.points)),
  toy: (value) => typeof value === 'string',
  arcadeBest: (value) => Number.isFinite(value) && value >= 0,
  coins: isCount,
  streak: isCount,
  ducks: (value) => isWords(value) && value.includes('bill'),
  duck: (value) => typeof value === 'string',
  hearts: (value) => isObject(value) && Object.values(value).every((level) => isCount(level) && level > 0),
  cabinets: isWords,
  settings: isObject,
  coached: isWords,
};

function understand(text) {
  let data = null;
  try { data = JSON.parse(text); } catch { /* start fresh */ }
  const healthy = Object.fromEntries(Object.entries(isObject(data) ? data : {}).filter(([name, value]) => HEALTHY[name]?.(value)));
  return { ...EMPTY, ...healthy, settings: { ...EMPTY.settings, ...healthy.settings } };
}

export class Save {
  #data; #storage; #real = null;

  constructor(storage) {
    this.#storage = storage;
    let text = null;
    try { text = storage.getItem(GAME.saveKey) ?? storage.getItem(GAME.oldSaveKey); } catch { /* private browsing: play on without saving */ }
    this.#data = understand(text);
  }

  get(name) { return this.#data[name]; }

  set(name, value) {
    this.#data = { ...this.#data, [name]: value };
    if (this.isPretending) return;
    try { this.#storage.setItem(GAME.saveKey, JSON.stringify(this.#data)); } catch { /* the same */ }
  }

  get isPretending() { return this.#real !== null; }

  /** From now on this is what we remember, and nothing is written, until `stopPretending`. The settings stay. */
  pretend(data) {
    this.#real ??= this.#data;
    this.#data = { ...EMPTY, ...data, settings: this.#data.settings };
  }

  stopPretending() {
    if (this.#real) this.#data = this.#real;
    this.#real = null;
  }

  setting(name, value) { this.set('settings', { ...this.#data.settings, [name]: value }); }

  /** @returns { best, isRecord } */
  addResult(stageId, { stars, points }) {
    const before = this.#data.results[stageId] ?? { stars: {}, points: 0 };
    this.set('results', { ...this.#data.results, [stageId]: { stars: bestStars(before.stars, stars), points: Math.max(before.points, points) } });
    return { best: Math.max(before.points, points), isRecord: points > before.points && before.points > 0 };
  }

  addArcade(points) {
    const before = this.#data.arcadeBest;
    this.set('arcadeBest', Math.max(before, points));
    return { best: Math.max(before, points), isRecord: points > before };
  }

  get starCount() { return Object.values(this.#data.results).reduce((sum, { stars }) => sum + countStars(stars), 0); }

  wasCoached(name) { return this.#data.coached.includes(name); }
  coach(name) { if (!this.wasCoached(name)) this.set('coached', [...this.#data.coached, name]); }
}
