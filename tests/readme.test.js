/** The README is the source for the website and the tutorials, so whatever it names must exist, and nothing may be missing. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CLUBS, FRIENDS } from '../src/content/friends.js';
import { SONGS } from '../src/content/songs/index.js';
import { STAGES } from '../src/content/stages.js';
import { TOYS } from '../src/content/toys.js';
import { BOSS_WORDS, CHALLENGE_WORDS, POWER_WORDS } from '../src/content/words.js';
import { WORLDS } from '../src/content/worlds.js';
import { PAY } from '../src/rules/rewards.js';
import { TABLE } from '../src/rules/tuning.js';

const ROOT = new URL('../', import.meta.url);
const readme = readFileSync(new URL('README.md', ROOT), 'utf8');

test('the README names every world, tank, boss, friend, club, cabinet, power and challenge', () => {
  const names = [WORLDS, STAGES, CLUBS, FRIENDS, TOYS, Object.values(POWER_WORDS), Object.values(CHALLENGE_WORDS)].flat().map(({ name }) => name);
  for (const name of [...names, ...Object.values(BOSS_WORDS).map(({ title }) => title)]) assert.ok(readme.includes(name), name);
  for (const { stars, name } of TOYS) if (stars) assert.match(readme, new RegExp(`${name} \\(${stars}`));
});

test('its numbers are the numbers of the game', () => {
  for (const words of [`${STAGES.length} tanks`, `${FRIENDS.length} living friends`, `${TOYS.length} cabinets`, `${Object.keys(SONGS).length} original`, `starts at ${TABLE.jackpot.toLocaleString('en-US')} points`, `A win pays ${PAY.win}`, `pays ${PAY.club} coins`]) assert.ok(readme.includes(words), words);
});

test('its pictures and files exist', () => {
  for (const [, path] of readme.matchAll(/(?:src="|\]\(|`)((?:docs|src|tools|videos)\/[\w./-]+)/g)) assert.ok(existsSync(new URL(path, ROOT)), path);
});
