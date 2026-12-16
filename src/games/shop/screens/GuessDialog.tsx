import type { Dispatch, FormEvent } from 'react';
import { takeFocus } from '../../../app/focus';
import { art } from '../art';
import { basketGroups, basketTotal, helpSteps, money, pluralName, type Challenge } from '../rules';
import type { Action, ShopState } from '../state';

interface Props {
  state: ShopState;
  challenge: Challenge;
  dispatch: Dispatch<Action>;
}

function AmountBoxes({ state, dispatch, prefix, between }: Pick<Props, 'state' | 'dispatch'> & { prefix: string; between?: string }) {
  const box = (field: 'pounds' | 'pence') => ({
    id: `${prefix}-${field}`,
    inputMode: 'numeric' as const,
    autoComplete: 'off',
    maxLength: 2,
    value: state.guess[field],
    onChange: (e: { target: { value: string } }) => dispatch({ type: 'typeAmount', field, text: e.target.value }),
  });
  return (
    <>
      <label htmlFor={`${prefix}-pounds`}>£<span className="visually-hidden"> pounds</span></label>
      <input {...box('pounds')} />
      {between && <span aria-hidden="true">{between}</span>}
      <input {...box('pence')} />
      <label htmlFor={`${prefix}-pence`}>p<span className="visually-hidden"> pence</span></label>
    </>
  );
}

export function GuessDialog({ state, challenge, dispatch }: Props) {
  const { guess, cart } = state;
  const steps = helpSteps(challenge, cart);
  const step = steps[guess.step];
  const send = (type: 'submitGuess' | 'checkStep') => (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type });
  };

  return (
    <div className="shade">
      <div className="guess" role="dialog" aria-modal="true" aria-labelledby="guess-title">
        <h2 id="guess-title">How much will this basket cost?</h2>
        <ul className="groups">
          {basketGroups(challenge, cart).map(({ item, count, cost }) => (
            <li key={item.id}>
              <span className="group-art">
                {Array.from({ length: count }, (_, n) => (
                  <img key={n} src={art[item.id]} alt="" className={count > 8 ? 'small' : count > 3 ? 'medium' : 'large'} />
                ))}
              </span>
              <span className="group-label">{count} {pluralName(item, count)}</span>
              <span className="price-pill">{money(cost)}</span>
            </li>
          ))}
        </ul>

        {guess.mode === 'guess' && (
          <div className="guess-panel" ref={takeFocus} tabIndex={-1}>
            <form className="amount amount-large" onSubmit={send('submitGuess')}>
              <AmountBoxes state={state} dispatch={dispatch} prefix="guess" between="and" />
              <button className="primary check">Check</button>
            </form>
            <p className="feedback" aria-live="polite">{guess.feedback}</p>
            <div className="guess-more">
              <span>Tries: {guess.tries}</span>
              <button className="outline" onClick={() => dispatch({ type: 'startHelp' })}>Help me</button>
              <button className="outline" onClick={() => dispatch({ type: 'backToShop' })}>Back to shop</button>
            </div>
          </div>
        )}

        {guess.mode === 'ask' && (
          <div className="tinted ask" ref={takeFocus} tabIndex={-1}>
            <p className="ask-feedback">{guess.feedback}</p>
            <p className="ask-title">Do you need help?</p>
            <div className="ask-buttons">
              <button className="yes" onClick={() => dispatch({ type: 'startHelp' })}>Yes, help me</button>
              <button className="outline no" onClick={() => dispatch({ type: 'keepGuessing' })}>No, I'll keep guessing</button>
            </div>
          </div>
        )}

        {guess.mode === 'help' && step && (
          <div className="tinted help" ref={takeFocus} tabIndex={-1}>
            <p className="help-title">Let’s add it together. Step {guess.step + 1} of {steps.length}: add the {step.name}</p>
            <form className="amount" onSubmit={send('checkStep')}>
              <span className="help-sum">{money(step.a)} + {money(step.b)} =</span>
              <AmountBoxes state={state} dispatch={dispatch} prefix="help" />
              <button className="primary check">Check</button>
            </form>
            <p className="help-message" aria-live="polite">{guess.helpMessage}</p>
            <button className="outline" onClick={() => dispatch({ type: 'keepGuessing' })}>I'll guess on my own</button>
          </div>
        )}

        {guess.mode === 'right' && (
          <div className="right" ref={takeFocus} tabIndex={-1}>
            <p>Yes! It costs {money(basketTotal(challenge, cart))}</p>
            <button className="primary" onClick={() => dispatch({ type: 'openPurse' })}>Open my purse and pay</button>
          </div>
        )}

        <div className="notes">
          <label htmlFor="notes">My notes</label>
          <span id="notes-hint">Jot down your adding here.</span>
          {/* Kept in memory only: never stored or sent anywhere. */}
          <textarea id="notes" aria-describedby="notes-hint" autoComplete="off" value={state.notes}
            onChange={(e) => dispatch({ type: 'typeNotes', text: e.target.value })} />
        </div>
      </div>
    </div>
  );
}
