/** Paints the scene of a world: the back of the tank, and the plants in front. */
import * as arcade from './arcade.js';
import * as bathtub from './bathtub.js';
import * as deep from './deep.js';
import * as disco from './disco.js';
import * as drain from './drain.js';
import { sheet } from './kit.js';

const SCENES = { bathtub, disco, arcade, drain, deep };
const SEED = 4711;

export const paintBack = (name) => sheet(SCENES[name].back, SEED);
export const paintFront = (name) => sheet(SCENES[name].front, SEED + 1);
