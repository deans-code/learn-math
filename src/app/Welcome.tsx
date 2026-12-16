import { assistant } from '../games/shop/art';
import { takeFocus } from './focus';

export function Welcome({ onPlayShop }: { onPlayShop: () => void }) {
  return (
    <div className="welcome">
      <h1 ref={takeFocus} tabIndex={-1}>Learn Maths</h1>
      <p>Which game would you like to play?</p>
      <div className="games">
        <button className="game-card" onClick={onPlayShop}>
          <span className="game-art"><img src={assistant} alt="" /></span>
          <span className="game-name">Sam's Market</span>
          <span className="game-about">Follow your list, add it up, pay</span>
          <span className="game-play">Play</span>
        </button>
        {['Game 2', 'Game 3'].map((name) => (
          <div className="game-soon" key={name}>
            <span className="game-soon-name">{name}</span>
            <span>Coming soon</span>
          </div>
        ))}
      </div>
    </div>
  );
}
