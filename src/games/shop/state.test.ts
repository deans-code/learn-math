import { describe, expect, it } from 'vitest';
import type { Challenge, ItemId } from './rules';
import { initialState, reducer, type Action, type ShopState } from './state';

const challenge: Challenge = {
  level: 'medium',
  round: 1,
  want: { apple: 3, bread: 1, milk: 2 },
  prices: { apple: 5, banana: 8, bread: 20, milk: 15, cheese: 18, juice: 12, cookie: 7, carrot: 4 },
};
const list: ItemId[] = ['apple', 'apple', 'apple', 'bread', 'milk', 'milk']; // 65p

const run = (state: ShopState, ...actions: Action[]) => actions.reduce(reducer, state);
const shopping = run(initialState, { type: 'start', challenge }, { type: 'goShopping' });
const fill = list.map((id): Action => ({ type: 'add', id }));
const atTill = run(shopping, ...fill, { type: 'goToTill' });
const guess = (state: ShopState, pence: string) =>
  run(state, { type: 'typeAmount', field: 'pence', text: pence }, { type: 'submitGuess' });
const paying = run(guess(atTill, '65'), { type: 'openPurse' });

describe('basket', () => {
  it('takes a listed item', () => {
    const state = run(shopping, { type: 'add', id: 'apple' });
    expect(state.cart).toEqual(['apple']);
    expect(state.say).toBe('Apple in the basket. That one is 5p.');
  });

  it('refuses items that are not wanted', () => {
    expect(run(shopping, { type: 'add', id: 'cheese' })).toMatchObject({ cart: [], say: 'Cheese is not on your list.' });
    const extra = run(shopping, { type: 'add', id: 'bread' }, { type: 'add', id: 'bread' });
    expect(extra).toMatchObject({ cart: ['bread'], say: 'You have enough bread already.' });
  });

  it('puts an item back', () => {
    const state = run(shopping, { type: 'add', id: 'apple' }, { type: 'add', id: 'bread' }, { type: 'remove', index: 0 });
    expect(state.cart).toEqual(['bread']);
  });
});

describe('till', () => {
  it('keeps the player in the shop until the list is complete', () => {
    const state = run(shopping, { type: 'add', id: 'apple' }, { type: 'goToTill' });
    expect(state).toMatchObject({ screen: 'shop', say: 'Check your list. You still need more apples.' });
  });

  it('asks for a guess once it is', () => {
    expect(atTill.screen).toBe('guess');
  });
});

describe('guessing', () => {
  it('says whether a wrong guess was high or low', () => {
    expect(guess(atTill, '70').guess.feedback).toBe('70p is too much. Try a bit lower.');
    expect(guess(atTill, '60').guess.feedback).toBe('60p is not enough. Try a bit higher.');
  });

  it('asks for something to be typed', () => {
    const state = run(atTill, { type: 'submitGuess' });
    expect(state.guess).toMatchObject({ tries: 0, feedback: 'Type your guess in the boxes first.' });
  });

  it('keeps only two digits', () => {
    expect(run(atTill, { type: 'typeAmount', field: 'pence', text: 'a1b23' }).guess.pence).toBe('12');
  });

  it('offers help after the third and sixth wrong guess', () => {
    let state = atTill;
    const modes = [];
    for (let i = 0; i < 6; i++) {
      state = guess(state, '1');
      modes.push(state.guess.mode);
      state = run(state, { type: 'keepGuessing' });
    }
    expect(modes).toEqual(['guess', 'guess', 'ask', 'guess', 'guess', 'ask']);
  });

  it('allows paying after a correct guess only', () => {
    expect(run(atTill, { type: 'openPurse' }).screen).toBe('guess');
    expect(paying.screen).toBe('pay');
  });
});

describe('help', () => {
  const helping = run(atTill, { type: 'startHelp' });
  const step = (state: ShopState, pence: string) =>
    run(state, { type: 'typeAmount', field: 'pence', text: pence }, { type: 'checkStep' });

  it('hints on the second wrong answer to a step', () => {
    const once = step(helping, '1');
    expect(once.guess.helpMessage).toBe('Not quite. Have another go.');
    expect(step(once, '1').guess.helpMessage).toBe('Pounds first: 0 + 0. Then pence: 15 + 20.');
  });

  it('adds one set at a time until the total is found', () => {
    const second = step(helping, '35'); // 15p apples + 20p bread
    expect(second.guess).toMatchObject({ mode: 'help', step: 1 });
    expect(step(second, '65').guess.mode).toBe('right'); // + 30p milk
  });
});

describe('notes', () => {
  const noted = run(atTill, { type: 'typeNotes', text: '15 + 20' });

  it('survive guesses, help and a trip back to the shop', () => {
    const state = run(guess(noted, '1'), { type: 'startHelp' }, { type: 'backToShop' }, { type: 'goToTill' });
    expect(state).toMatchObject({ screen: 'guess', notes: '15 + 20' });
  });

  it('are empty for a new challenge', () => {
    expect(run(noted, { type: 'start', challenge }).notes).toBe('');
  });
});

describe('paying', () => {
  const coins = (...values: number[]) => values.map((value): Action => ({ type: 'putCoin', value }));

  it('rejects too little and too much', () => {
    expect(run(paying, ...coins(50), { type: 'pay' }).payMessage).toContain('Not quite enough');
    expect(run(paying, ...coins(50, 20), { type: 'pay' }).payMessage).toContain('too much');
  });

  it('accepts the exact amount', () => {
    expect(run(paying, ...coins(50, 10, 5), { type: 'pay' }).screen).toBe('done');
  });

  it('cannot use more coins than the purse holds, and takes them back', () => {
    const state = run(paying, ...coins(50, 50, 50, 50));
    expect(state.paid).toEqual([50, 50, 50]);
    expect(run(state, { type: 'takeBack', index: 0 }).paid).toEqual([50, 50]);
  });
});
