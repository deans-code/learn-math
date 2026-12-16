import type { Dispatch, PointerEvent } from 'react';
import { takeFocus } from '../../../app/focus';
import { art, assistant } from '../art';
import { isListComplete, itemById, ITEMS, money, shoppingList, type Challenge } from '../rules';
import type { Action, ShopState } from '../state';
import type { Dragged } from '../useDrag';

interface Props {
  state: ShopState;
  challenge: Challenge;
  dispatch: Dispatch<Action>;
  startDrag: (event: PointerEvent<HTMLElement>, dragged: Dragged) => void;
  onHome: () => void;
  draggingBasket: boolean;
  overTill: boolean;
}

/** The shop itself. It stays on screen, but out of reach, while a dialog or the purse is open. */
export function Scene({ state, challenge, dispatch, startDrag, onHome, draggingBasket, overTill }: Props) {
  const shopping = state.screen === 'shop';
  const covered = state.screen === 'guess' || state.screen === 'done';
  const { cart } = state;

  return (
    <>
      <div className="floor" />
      <header className="shop-header" inert={covered}>
        <button className="plain" onClick={onHome}>Games</button>
        <h1 ref={takeFocus} tabIndex={-1}>Sam's Market</h1>
      </header>
      <p className="speech" aria-live="polite">{state.say}</p>

      <div inert={!shopping}>
        <div className="shelf shelf-top" />
        <div className="shelf shelf-bottom" />
        {ITEMS.map((item, index) => {
          const price = money(challenge.prices[item.id]);
          return (
            <button key={item.id} className="product" aria-label={`${item.name}, ${price}. Add to basket`}
              style={{ left: 36 + (index % 4) * 184, top: index < 4 ? 90 : 336 }}
              onPointerDown={(e) => startDrag(e, { kind: 'item', id: item.id })}
              // Pointer presses are handled by the drag; this is for the keyboard.
              onClick={(e) => e.detail === 0 && dispatch({ type: 'add', id: item.id })}>
              <img src={art[item.id]} alt="" />
              <span className="price-tag">
                <span>{price}</span>
                <span className="price-name">{item.name}</span>
              </span>
            </button>
          );
        })}

        <img className="assistant" src={assistant} alt="Sam, the shop assistant" />
        <div className="counter" />
        <button className={`till${overTill ? ' till-over' : ''}`} aria-label="Pay at the till" onClick={() => dispatch({ type: 'goToTill' })}>
          <span className="till-screen">TILL</span>
          <span className="till-keys">
            {Array.from({ length: 8 }, (_, key) => <span key={key} />)}
          </span>
        </button>

        <div className={`basket${draggingBasket ? ' basket-lifted' : ''}`}
          onPointerDown={(e) => cart.length > 0 && startDrag(e, { kind: 'basket' })}>
          <div className="basket-handle" />
          <div className="basket-body">
            {cart.map((id, index) => (
              <button key={index} className="basket-item" aria-label={`Put back ${itemById(id).name}`}
                onPointerDown={(e) => e.stopPropagation()} onClick={() => dispatch({ type: 'remove', index })}>
                <img src={art[id]} alt="" />
              </button>
            ))}
            {cart.length === 0 && <span className="basket-empty">Your basket. Drag things here</span>}
          </div>
        </div>

        <section className="my-list" aria-label="My shopping list">
          <h2>My shopping list</h2>
          <ul>
            {shoppingList(challenge, cart).map(({ item, label, got, wanted }) => (
              <li key={item.id} className={got === wanted ? 'found' : undefined}>
                <img src={art[item.id]} alt="" />
                <span className="my-list-label">{label}</span>
                <span>{got === wanted ? '✓' : `${got} of ${wanted}`}</span>
              </li>
            ))}
          </ul>
          {shopping && isListComplete(challenge, cart) && (
            <button className="primary my-list-go" onClick={() => dispatch({ type: 'goToTill' })}>All found! Go to the till</button>
          )}
        </section>

        <div className="purse-closed">
          <span className="clasp clasp-left" />
          <span className="clasp clasp-right" />
          <span className="purse-title">My purse</span>
          <span className="purse-hint">Open it at the till</span>
        </div>
      </div>
    </>
  );
}
