/** The art on every cabinet, by name. To add one: paint it here, and give it a name and colours in content/toys.js. */
import { caseSheet } from './kit.js';
import { cosmic, gold, hotrod, koi, neon, robot } from './loud.js';
import { candy, classic, jungle, pool } from './sunny.js';
import { dino, dragon, haunted, pirate } from './wild.js';

const ART = { classic, pool, dragon, cosmic, neon, hotrod, candy, haunted, jungle, pirate, robot, koi, dino, gold };

export const paintCase = (name) => caseSheet(ART[name].paint, ART[name].over);
export const CASE_ART = Object.keys(ART);
