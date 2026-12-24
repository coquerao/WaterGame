/** Keeps the layers apart: arrows only point down. Small files, no libraries, no loose ends. */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const SOURCE = fileURLToPath(new URL('../src', import.meta.url));
const MAY_IMPORT = {
  rules: [], content: [], audio: [], view: ['rules', 'content'], ui: ['rules', 'content', 'view'], app: ['rules', 'content', 'view', 'ui', 'audio'],
};
const LONGEST = 460;

const filesIn = (folder) => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesIn(path) : [path];
});
const files = filesIn(SOURCE).map((path) => ({ path, name: relative(SOURCE, path), text: readFileSync(path, 'utf8') }));
const layerOf = (name) => name.split('/')[0];
const importsOf = ({ text }) => [...text.matchAll(/from '([^']+)'/g)].map(([, from]) => from);

test('layers only import what is below them', () => {
  for (const file of files) for (const from of importsOf(file)) {
    assert.ok(from.startsWith('.'), `${file.name} imports the library ${from}`);
    const target = layerOf(relative(SOURCE, join(file.path, '..', from)));
    const own = layerOf(file.name);
    assert.ok(target === own || MAY_IMPORT[own].includes(target), `${file.name} may not import ${from}`);
  }
});

test('every import exists', () => {
  for (const file of files) for (const from of importsOf(file)) assert.ok(statSync(join(file.path, '..', from)).isFile(), `${file.name}: ${from}`);
});

test('every file says what it is for, and stays readable', () => {
  for (const { name, text } of files) {
    assert.match(text, /^\/\*\*/, `${name} has no comment on top`);
    assert.ok(text.split('\n').length <= LONGEST, `${name} is too long`);
  }
});

test('the rules can be repeated: no clock and no loose dice', () => {
  for (const { name, text } of files.filter(({ name: file }) => layerOf(file) === 'rules')) assert.doesNotMatch(text, /Math\.random|Date\.|performance\.|document\.|window\./, name);
});
