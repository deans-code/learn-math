// Everything that happens in the shop, as a pure function of what happened before.
import {
  basketTotal, coinsLeft, guessFeedback, helpHint, helpSteps, isListComplete, itemById, money, offersHelp,
  refusal, shoppingList, sum, typedPence,
  type Challenge, type ItemId,
} from './rules';

export interface GuessState {
  mode: 'guess' | 'ask' | 'help' | 'right';
  tries: number;
  feedback: string;
  pounds: string;
  pence: string;
  step: number;
  stepTries: number;
  helpMessage: string;
}

export interface ShopState {
  screen: 'level' | 'list' | 'shop' | 'guess' | 'pay' | 'done';
  challenge: Challenge | null;
  cart: ItemId[];
  notes: string;
  say: string;
  guess: GuessState;
  paid: number[];
  payMessage: string;
}

export type Action =
  | { type: 'chooseLevel' }
  | { type: 'start'; challenge: Challenge }
  | { type: 'goShopping' }
  | { type: 'add'; id: ItemId }
  | { type: 'remove'; index: number }
  | { type: 'goToTill' }
  | { type: 'backToShop' }
  | { type: 'typeNotes'; text: string }
  | { type: 'typeAmount'; field: 'pounds' | 'pence'; text: string }
  | { type: 'submitGuess' }
  | { type: 'keepGuessing' }
  | { type: 'startHelp' }
  | { type: 'checkStep' }
  | { type: 'openPurse' }
  | { type: 'putCoin'; value: number }
  | { type: 'takeBack'; index: number }
  | { type: 'pay' };

const GREETING = 'Hello! I’m Sam. Find everything on your list and drag it into your basket.';

const freshGuess: GuessState = {
  mode: 'guess', tries: 0, feedback: '', pounds: '', pence: '', step: 0, stepTries: 0, helpMessage: '',
};

export const initialState: ShopState = {
  screen: 'level', challenge: null, cart: [], notes: '', say: GREETING, guess: freshGuess, paid: [], payMessage: '',
};

export function reducer(state: ShopState, action: Action): ShopState {
  if (action.type === 'chooseLevel') return initialState;
  // A new challenge starts with everything blank, including the notes.
  if (action.type === 'start') return { ...initialState, screen: 'list', challenge: action.challenge };

  const { challenge, cart, guess } = state;
  if (!challenge) return state;
  const total = basketTotal(challenge, cart);
  const withGuess = (change: Partial<GuessState>) => ({ ...state, guess: { ...guess, ...change } });

  switch (action.type) {
    case 'goShopping':
      return { ...state, screen: 'shop' };

    case 'add': {
      if (state.screen !== 'shop') return state;
      const why = refusal(challenge, cart, action.id);
      if (why) return { ...state, say: why };
      const say = `${itemById(action.id).name} in the basket. That one is ${money(challenge.prices[action.id])}.`;
      return { ...state, cart: [...cart, action.id], say };
    }

    case 'remove':
      if (state.screen !== 'shop') return state;
      return { ...state, cart: cart.filter((_, index) => index !== action.index) };

    case 'goToTill': {
      if (state.screen !== 'shop') return state;
      if (!isListComplete(challenge, cart)) {
        const missing = shoppingList(challenge, cart).find((line) => line.got < line.wanted)!;
        return { ...state, say: `Check your list. You still need more ${missing.item.many}.` };
      }
      return { ...state, screen: 'guess', guess: freshGuess, say: 'Let’s see. How much do you think that is?' };
    }

    case 'backToShop':
      return { ...state, screen: 'shop', say: 'Take your time. Add or put back anything you like.' };

    case 'typeNotes':
      return { ...state, notes: action.text };

    case 'typeAmount':
      return withGuess({ [action.field]: action.text.replace(/\D/g, '').slice(0, 2) });

    case 'submitGuess': {
      if (guess.mode !== 'guess') return state;
      if (!guess.pounds && !guess.pence) return withGuess({ feedback: 'Type your guess in the boxes first.' });
      const value = typedPence(guess.pounds, guess.pence);
      const tries = guess.tries + 1;
      if (value === total) return withGuess({ mode: 'right', tries });
      return withGuess({
        tries, mode: offersHelp(tries) ? 'ask' : 'guess', pounds: '', pence: '',
        feedback: guessFeedback(value, total),
      });
    }

    case 'keepGuessing':
      return withGuess({ mode: 'guess', pounds: '', pence: '' });

    case 'startHelp':
      return withGuess({ mode: 'help', step: 0, stepTries: 0, pounds: '', pence: '', helpMessage: '' });

    case 'checkStep': {
      const steps = helpSteps(challenge, cart);
      const step = steps[guess.step];
      if (guess.mode !== 'help' || !step) return state;
      if (typedPence(guess.pounds, guess.pence) !== step.a + step.b) {
        const stepTries = guess.stepTries + 1;
        return withGuess({ stepTries, helpMessage: stepTries < 2 ? 'Not quite. Have another go.' : helpHint(step) });
      }
      if (guess.step + 1 >= steps.length) return withGuess({ mode: 'right' });
      return withGuess({
        step: guess.step + 1, stepTries: 0, pounds: '', pence: '', helpMessage: 'Well done! Now the next one.',
      });
    }

    case 'openPurse':
      if (guess.mode !== 'right') return state;
      return { ...state, screen: 'pay', paid: [], payMessage: '', say: `That will be ${money(total)}, please.` };

    case 'putCoin':
      if (state.screen !== 'pay' || coinsLeft(challenge.level, state.paid, action.value) <= 0) return state;
      return { ...state, paid: [...state.paid, action.value], payMessage: '' };

    case 'takeBack':
      return { ...state, paid: state.paid.filter((_, index) => index !== action.index), payMessage: '' };

    case 'pay': {
      if (state.screen !== 'pay') return state;
      const paid = sum(state.paid);
      if (paid === total) return { ...state, screen: 'done' };
      const payMessage = paid < total ? 'Not quite enough yet. Count again and add more.' : 'That is too much. Take some back.';
      return { ...state, payMessage };
    }
  }
}
