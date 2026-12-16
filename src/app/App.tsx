import { useState } from 'react';
import { ShopGame } from '../games/shop/ShopGame';
import { Stage } from './Stage';
import { Welcome } from './Welcome';

export function App() {
  const [game, setGame] = useState<'welcome' | 'shop'>('welcome');
  return (
    <Stage>
      {game === 'welcome' ? <Welcome onPlayShop={() => setGame('shop')} /> : <ShopGame onHome={() => setGame('welcome')} />}
    </Stage>
  );
}
