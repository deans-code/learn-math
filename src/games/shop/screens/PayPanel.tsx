import type { Dispatch, PointerEvent } from 'react';
import { takeFocus } from '../../../app/focus';
import { basketTotal, coinName, coinsLeft, LEVELS, money, type Challenge } from '../rules';
import type { Action, ShopState } from '../state';
import type { Dragged } from '../useDrag';

export function coinClass(value: number): string {
  if (value === 200) return 'coin coin-two';
  if (value === 100) return 'coin coin-gold';
  if (value < 5) return 'coin coin-copper';
  return value === 50 || value === 20 ? 'coin coin-silver coin-seven' : 'coin coin-silver';
}

interface Props {
  state: ShopState;
  challenge: Challenge;
  dispatch: Dispatch<Action>;
  startDrag: (event: PointerEvent<HTMLElement>, dragged: Dragged) => void;
}

export function PayPanel({ state, challenge, dispatch, startDrag }: Props) {
  return (
    <div className="pay">
      <h2 className="to-pay" ref={takeFocus} tabIndex={-1}>To pay: {money(basketTotal(challenge, state.cart))}</h2>

      <div className="tray" role="group" aria-label="Money on the counter">
        {state.paid.map((value, index) => (
          <button key={index} aria-label={`Take back ${coinName(value)}`} onClick={() => dispatch({ type: 'takeBack', index })}>
            <span className={coinClass(value)}>{coinName(value)}</span>
          </button>
        ))}
        {state.paid.length === 0 && <span className="tray-empty">Put your money here</span>}
      </div>

      <div className="pay-row">
        <button className="primary" onClick={() => dispatch({ type: 'pay' })}>Pay</button>
        {/* The total on the counter is deliberately not shown: counting it is the point. */}
        <span aria-live="polite">{state.payMessage || 'Count your coins, then press Pay.'}</span>
      </div>

      <div className="purse-open">
        <h2>My purse</h2>
        <p>Drag or tap coins. Tap a coin on the counter to take it back.</p>
        <div className="coins">
          {LEVELS[challenge.level].purse.map(([value]) => {
            const left = coinsLeft(challenge.level, state.paid, value);
            return (
              // Not `disabled`, which would throw keyboard focus away as the last coin goes.
              <button key={value} aria-label={`Take a ${coinName(value)} coin, ${left} left`} aria-disabled={left === 0}
                onPointerDown={(e) => left > 0 && startDrag(e, { kind: 'coin', value })}
                onClick={(e) => e.detail === 0 && dispatch({ type: 'putCoin', value })}>
                <span className={coinClass(value)}>{coinName(value)}</span>
                <span className="coins-left">{left} left</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
