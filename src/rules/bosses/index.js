/** All bosses by name. */
import { Angler } from './angler.js';
import { Crab } from './crab.js';
import { Drain } from './drain.js';
import { Duck } from './duck.js';
import { Octopus } from './octopus.js';

const BOSSES = { duck: Duck, octopus: Octopus, crab: Crab, drain: Drain, angler: Angler };

export const makeBoss = ({ id, health }) => new BOSSES[id]({ id, health });
export const BOSS_IDS = Object.keys(BOSSES);
