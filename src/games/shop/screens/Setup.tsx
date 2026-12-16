import { takeFocus } from '../../../app/focus';
import { art, assistant } from '../art';
import { LEVELS, shoppingList, type Challenge, type LevelId } from '../rules';

export function LevelScreen({ onPick, onBack }: { onPick: (level: LevelId) => void; onBack: () => void }) {
  return (
    <div className="levels">
      <h1 ref={takeFocus} tabIndex={-1}>How tricky shall we make it?</h1>
      <div className="level-cards">
        {(Object.keys(LEVELS) as LevelId[]).map((id) => (
          <button className="level-card" key={id} onClick={() => onPick(id)}>
            <span className="level-name">{LEVELS[id].name}</span>
            <span className="price-pill">{LEVELS[id].prices}</span>
            <span className="level-hint">{LEVELS[id].hint}</span>
          </button>
        ))}
      </div>
      <button className="plain levels-back" onClick={onBack}>Back to games</button>
    </div>
  );
}

export function ListScreen({ challenge, onGo }: { challenge: Challenge; onGo: () => void }) {
  return (
    <div className="list-screen">
      <img className="list-assistant" src={assistant} alt="Sam, the shop assistant" />
      <div className="list-paper">
        <span className="list-round">{LEVELS[challenge.level].name} · Challenge {challenge.round}</span>
        <h1 ref={takeFocus} tabIndex={-1}>Your shopping list</h1>
        <ul>
          {shoppingList(challenge, []).map(({ item, label }) => (
            <li key={item.id}>
              <img src={art[item.id]} alt="" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
        <button className="primary list-go" onClick={onGo}>Go shopping</button>
      </div>
    </div>
  );
}
