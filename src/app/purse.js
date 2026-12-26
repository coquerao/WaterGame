/** Coins, winning streaks and prize capsules: everything a round gives you to keep. */
import { CLUBS, clubOf, friendOf, FRIENDS, RANKS } from '../content/friends.js';
import { perkOf } from '../rules/perks.js';
import { meetTwin, openCapsule, PAY, payFor, qualityFor } from '../rules/rewards.js';

export class Purse {
  #save;

  constructor(save) { this.#save = save; }

  get coins() { return this.#save.get('coins'); }
  get streak() { return this.#save.get('streak'); }
  get canBuyCapsule() { return this.coins >= PAY.capsule; }

  // --- friends

  owns(id) { return this.#save.get('ducks').includes(id); }
  heartsOf(id) { return this.#save.get('hearts')[id] ?? 1; }
  /** Who sits in the corner and helps: { species, level, ...friend } */
  get helper() {
    const friend = friendOf(this.#save.get('duck'));
    return { ...friend, level: this.heartsOf(friend.id) };
  }
  get count() { return FRIENDS.filter(({ id }) => this.owns(id)).length; }
  /** @returns { title, next: how many until the next title, or 0 } */
  get rank() {
    const { count } = this;
    const [, title] = RANKS.findLast(([needed]) => count >= needed) ?? RANKS[0];
    const following = RANKS.find(([needed]) => needed > count);
    return { title, next: following ? following[0] - count : 0 };
  }

  // --- coins

  /** @returns { coins, times, streak, quality: of the capsule that waits now } */
  settle({ isWon, starCount = 0, isBoss = false, jackpots = 0 }) {
    const streak = isWon ? this.streak + 1 : 0;
    const pay = payFor({ isWon, starCount, isBoss, streak, jackpots });
    const { helper } = this;
    const coins = helper.species === 'duck' ? Math.round(pay.coins * (1 + perkOf(helper) / 100)) : pay.coins;
    this.#save.set('streak', streak);
    this.earn(coins);
    return { ...pay, coins, streak, quality: qualityFor({ isBoss, streak }) };
  }

  earn(coins) { this.#save.set('coins', this.coins + coins); }

  /** @returns whether there was enough */
  spend(coins) {
    if (this.coins < coins) return false;
    this.#save.set('coins', this.coins - coins);
    return true;
  }

  /** @returns { friend, quality, isNew, level, isLevelUp, coins, club, isClubFull }: coins for a twin nobody has room for, and for a full club */
  open(quality = 'plain') {
    const { prize: friend, isNew } = openCapsule(FRIENDS, this.#save.get('ducks'), Math.random, quality);
    const club = clubOf(friend.id);
    if (isNew) {
      this.#save.set('ducks', [...this.#save.get('ducks'), friend.id]);
      const isClubFull = club.members.every(({ id }) => this.owns(id));
      if (isClubFull) this.earn(PAY.club);
      return { friend, quality, isNew, level: 1, isLevelUp: false, club, isClubFull, coins: isClubFull ? PAY.club : 0 };
    }
    const { level, isLevelUp } = meetTwin(this.heartsOf(friend.id));
    this.#save.set('hearts', { ...this.#save.get('hearts'), [friend.id]: level });
    if (!isLevelUp) this.earn(PAY.twin);
    return { friend, quality, isNew, level, isLevelUp, club, isClubFull: false, coins: isLevelUp ? 0 : PAY.twin };
  }

  /** Everybody, club by club: [{ club, members: [{ friend, isOwned, level }] }] */
  get clubs() { return CLUBS.map((club) => ({ club, members: club.members.map((friend) => ({ friend, isOwned: this.owns(friend.id), level: this.heartsOf(friend.id) })) })); }
}
