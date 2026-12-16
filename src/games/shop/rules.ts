// The rules of Sam's Market. No React and no DOM, so they can be tested directly.

export const ITEMS = [
  { id: 'apple', name: 'Apple', many: 'apples' },
  { id: 'banana', name: 'Banana', many: 'bananas' },
  { id: 'bread', name: 'Bread', many: 'breads' },
  { id: 'milk', name: 'Milk', many: 'milks' },
  { id: 'cheese', name: 'Cheese', many: 'cheeses' },
  { id: 'juice', name: 'Juice', many: 'juices' },
  { id: 'cookie', name: 'Cookie', many: 'cookies' },
  { id: 'carrot', name: 'Carrot', many: 'carrots' },
] as const;

export type ItemId = (typeof ITEMS)[number]['id'];
export type Item = (typeof ITEMS)[number];

export type LevelId = 'easy' | 'medium' | 'hard';

export interface Level {
  name: string;
  prices: string;
  hint: string;
  /** Price range in pence, in multiples of `step`. */
  min: number;
  max: number;
  step: number;
  /** How many different things are on the list, and the most of any one of them. */
  kinds: [number, number];
  quantity: number;
  /** [coin value in pence, how many are in the purse] */
  purse: [number, number][];
}

export const LEVELS: Record<LevelId, Level> = {
  easy: {
    name: 'Easy', prices: '10p or under', hint: 'A short list',
    min: 1, max: 10, step: 1, kinds: [2, 3], quantity: 2,
    purse: [[20, 2], [10, 4], [5, 3], [2, 4], [1, 3]],
  },
  medium: {
    name: 'Medium', prices: '20p or under', hint: 'A few more things',
    min: 2, max: 20, step: 1, kinds: [3, 3], quantity: 3,
    purse: [[50, 3], [20, 3], [10, 4], [5, 3], [2, 4], [1, 3]],
  },
  hard: {
    name: 'Hard', prices: 'Up to £1 each', hint: 'Bigger sums',
    min: 10, max: 100, step: 5, kinds: [3, 4], quantity: 3,
    purse: [[200, 3], [100, 4], [50, 3], [20, 4], [10, 4], [5, 4]],
  },
};

export interface Challenge {
  level: LevelId;
  round: number;
  prices: Record<ItemId, number>;
  want: Partial<Record<ItemId, number>>;
}

/** Returns a number from 0 up to but not including 1, like Math.random. */
export type Random = () => number;

export function createChallenge(level: LevelId, round: number, random: Random = Math.random): Challenge {
  const { min, max, step, kinds, quantity } = LEVELS[level];
  const between = (a: number, b: number) => a + Math.floor(random() * (b - a + 1));

  const prices = {} as Record<ItemId, number>;
  for (const { id } of ITEMS) prices[id] = between(min / step, max / step) * step;

  const left: ItemId[] = ITEMS.map((item) => item.id);
  const want: Challenge['want'] = {};
  const count = between(kinds[0], kinds[1]);
  for (let i = 0; i < count; i++) {
    const [id] = left.splice(between(0, left.length - 1), 1);
    want[id!] = between(1, quantity);
  }
  // Every list asks for more than one of something.
  const wanted = Object.keys(want) as ItemId[];
  if (wanted.every((id) => want[id] === 1)) want[wanted[0]!] = 2;

  return { level, round, prices, want };
}

export function money(pence: number): string {
  return pence < 100 ? `${pence}p` : `£${(pence / 100).toFixed(2)}`;
}

/** The value of what was typed into a pounds box and a pence box. */
export function typedPence(pounds: string, pence: string): number {
  return Number(pounds || 0) * 100 + Number(pence || 0);
}

export const itemById = (id: ItemId): Item => ITEMS.find((item) => item.id === id)!;

const countOf = (cart: ItemId[], id: ItemId) => cart.filter((other) => other === id).length;

export const pluralName = (item: Item, count: number) => (count > 1 ? item.many : item.name.toLowerCase());

export function shoppingList(challenge: Challenge, cart: ItemId[]) {
  return ITEMS.filter((item) => challenge.want[item.id]).map((item) => {
    const wanted = challenge.want[item.id]!;
    return { item, wanted, got: countOf(cart, item.id), label: `${wanted} ${pluralName(item, wanted)}` };
  });
}

export const isListComplete = (challenge: Challenge, cart: ItemId[]) =>
  shoppingList(challenge, cart).every((line) => line.got === line.wanted);

/** Why an item cannot go in the basket, or null if it can. */
export function refusal(challenge: Challenge, cart: ItemId[], id: ItemId): string | null {
  const item = itemById(id);
  const wanted = challenge.want[id] ?? 0;
  if (!wanted) return `${item.name} is not on your list.`;
  if (countOf(cart, id) >= wanted) return `You have enough ${pluralName(item, wanted)} already.`;
  return null;
}

export function basketGroups(challenge: Challenge, cart: ItemId[]) {
  return ITEMS.map((item) => ({ item, count: countOf(cart, item.id) }))
    .filter((group) => group.count > 0)
    .map((group) => ({ ...group, cost: group.count * challenge.prices[group.item.id] }));
}

export const basketTotal = (challenge: Challenge, cart: ItemId[]) =>
  cart.reduce((total, id) => total + challenge.prices[id], 0);

/** Help is offered after every third wrong guess. */
export const offersHelp = (wrongGuesses: number) => wrongGuesses > 0 && wrongGuesses % 3 === 0;

export const guessFeedback = (guess: number, total: number) =>
  `${money(guess)}${guess > total ? ' is too much. Try a bit lower.' : ' is not enough. Try a bit higher.'}`;

/** One addition per step: the running total plus the next set of items. */
export function helpSteps(challenge: Challenge, cart: ItemId[]) {
  const [first, ...rest] = basketGroups(challenge, cart);
  let running = first?.cost ?? 0;
  return rest.map((group) => {
    const step = { a: running, b: group.cost, name: pluralName(group.item, group.count) };
    running += group.cost;
    return step;
  });
}

export function helpHint({ a, b }: { a: number; b: number }): string {
  const carries = (a % 100) + (b % 100) >= 100;
  return `Pounds first: ${Math.floor(a / 100)} + ${Math.floor(b / 100)}. Then pence: ${a % 100} + ${b % 100}${
    carries ? '. 100p makes another pound!' : '.'
  }`;
}

export const coinName = (value: number) => (value >= 100 ? `£${value / 100}` : `${value}p`);

export const coinsLeft = (level: LevelId, paid: number[], value: number) =>
  (LEVELS[level].purse.find(([coin]) => coin === value)?.[1] ?? 0) - paid.filter((coin) => coin === value).length;

export const sum = (coins: number[]) => coins.reduce((total, coin) => total + coin, 0);
