/** The video scripts must fit the game: real tanks, real cabinets, and a poster inside the film. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { stageOf } from '../src/content/stages.js';
import { TOYS } from '../src/content/toys.js';
import { VIDEOS } from '../tools/film/videos.js';

test('every video has a title, a poster and scenes that exist', () => {
  for (const [id, { title, about, rate, poster, scenes }] of Object.entries(VIDEOS)) {
    assert.ok(title && about && [30, 60].includes(rate), id);
    assert.ok(poster < scenes.reduce((sum, { seconds }) => sum + seconds, 0), `${id}: poster`);
    for (const { stage, toy } of scenes) {
      assert.ok(!stage || stageOf(stage), `${id}: ${stage}`);
      assert.ok(!toy || TOYS.some((one) => one.id === toy), `${id}: ${toy}`);
    }
    assert.ok(scenes.at(-1).end, `${id} ends with the name of the game`);
  }
});

test('every video is in the folder, with its poster', () => {
  for (const id of Object.keys(VIDEOS)) for (const type of ['mp4', 'jpg']) assert.ok(existsSync(new URL(`../videos/${id}.${type}`, import.meta.url)), `videos/${id}.${type}`);
});
