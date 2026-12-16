import { useReducer } from 'react';
import { coinName, createChallenge, type LevelId } from './rules';
import { art } from './art';
import { initialState, reducer } from './state';
import { useDrag } from './useDrag';
import { LevelScreen, ListScreen } from './screens/Setup';
import { Scene } from './screens/Scene';
import { GuessDialog } from './screens/GuessDialog';
import { PayPanel, coinClass } from './screens/PayPanel';
import { DoneDialog } from './screens/DoneDialog';
import './shop.css';

export function ShopGame({ onHome }: { onHome: () => void }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { drag, start } = useDrag((dragged, at, moved) => {
    // Drop areas are generous, to forgive small hands.
    if (dragged.kind === 'item' && (!moved || (at.x < 560 && at.y > 570))) dispatch({ type: 'add', id: dragged.id });
    if (dragged.kind === 'coin' && (!moved || (at.x < 640 && at.y > 390))) dispatch({ type: 'putCoin', value: dragged.value });
    if (dragged.kind === 'basket' && moved && at.x > 780 && at.y < 620) dispatch({ type: 'goToTill' });
  });

  const newChallenge = (level: LevelId, round: number) =>
    dispatch({ type: 'start', challenge: createChallenge(level, round) });
  const { challenge, screen } = state;

  if (!challenge || screen === 'level') {
    return <LevelScreen onPick={(level) => newChallenge(level, 1)} onBack={onHome} />;
  }
  if (screen === 'list') {
    return <ListScreen challenge={challenge} onGo={() => dispatch({ type: 'goShopping' })} />;
  }

  const dragging = drag?.moved ? drag.dragged : null;
  const overTill = dragging?.kind === 'basket' && drag!.x > 780 && drag!.y < 620;

  return (
    <>
      <Scene state={state} challenge={challenge} dispatch={dispatch} startDrag={start} onHome={onHome}
        draggingBasket={dragging?.kind === 'basket'} overTill={overTill} />
      {screen === 'guess' && <GuessDialog state={state} challenge={challenge} dispatch={dispatch} />}
      {screen === 'pay' && <PayPanel state={state} challenge={challenge} dispatch={dispatch} startDrag={start} />}
      {screen === 'done' && (
        <DoneDialog challenge={challenge} cart={state.cart} onHome={onHome}
          onNext={() => newChallenge(challenge.level, challenge.round + 1)}
          onLevel={() => dispatch({ type: 'chooseLevel' })} />
      )}
      {drag && dragging && (
        <div className={`ghost ${dragging.kind === 'coin' ? `ghost-coin ${coinClass(dragging.value)}` : `ghost-${dragging.kind}`}`}
          style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          {dragging.kind === 'coin' ? coinName(dragging.value) : (
            <img src={art[dragging.kind === 'item' ? dragging.id : state.cart[0]!]} alt="" />
          )}
        </div>
      )}
    </>
  );
}
