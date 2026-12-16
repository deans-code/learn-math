import { takeFocus } from '../../../app/focus';
import { assistant } from '../art';
import { basketTotal, money, type Challenge, type ItemId } from '../rules';

interface Props {
  challenge: Challenge;
  cart: ItemId[];
  onNext: () => void;
  onLevel: () => void;
  onHome: () => void;
}

export function DoneDialog({ challenge, cart, onNext, onLevel, onHome }: Props) {
  return (
    <div className="shade">
      <div className="done" role="dialog" aria-modal="true" aria-labelledby="done-title">
        <img src={assistant} alt="" />
        <h2 id="done-title" ref={takeFocus} tabIndex={-1}>Thank you!</h2>
        <p>You paid exactly {money(basketTotal(challenge, cart))}. Brilliant counting.</p>
        <button className="primary done-next" onClick={onNext}>Next challenge</button>
        <button className="outline" onClick={onLevel}>Change difficulty</button>
        <button className="outline" onClick={onHome}>Choose another game</button>
      </div>
    </div>
  );
}
