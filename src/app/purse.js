/** Coins, winning streaks and prize capsules: everything a round gives you to keep. */
import { DUCKS } from '../content/ducks.js';
import { openCapsule, PAY, payFor } from '../rules/rewards.js';

export class Purse {
  #save;

  constructor(save) { this.#save = save; }

  get coins() { return this.#save.get('coins'); }
  get streak() { return this.#save.get('streak'); }
  get canBuyCapsule() { return this.coins >= PAY.capsule; }

  /** @returns { coins, times, streak } */
  settle({ isWon, starCount = 0, isBoss = false }) {
    const streak = isWon ? this.streak + 1 : 0;
    const pay = payFor({ isWon, starCount, isBoss, streak });
    this.#save.set('streak', streak);
    this.earn(pay.coins);
    return { ...pay, streak };
  }

  earn(coins) { this.#save.set('coins', this.coins + coins); }

  /** @returns whether there was enough */
  spend(coins) {
    if (this.coins < coins) return false;
    this.#save.set('coins', this.coins - coins);
    return true;
  }

  /** @returns { duck, isNew, coins }: coins only for a duck you had already */
  open() {
    const owned = this.#save.get('ducks');
    const { prize, isNew } = openCapsule(DUCKS, owned, Math.random);
    if (isNew) this.#save.set('ducks', [...owned, prize.id]);
    else this.earn(PAY.twin);
    return { duck: prize, isNew, coins: isNew ? 0 : PAY.twin };
  }
}
