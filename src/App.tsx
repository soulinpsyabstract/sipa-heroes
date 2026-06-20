import { useState } from 'react';
import { useGameStore } from './store/gameStore';
import AdventureMap from './components/AdventureMap/AdventureMap';
import CombatScreen from './components/CombatScreen/CombatScreen';
import TownScreen from './components/TownScreen/TownScreen';
import HeroPanel from './components/UI/HeroPanel';
import './styles/game.css';

function MainMenu({ onStart }: { onStart: (names: string[], size: 36 | 72 | 108) => void }) {
  const [p1, setP1] = useState('Player 1');
  const [p2, setP2] = useState('Computer');
  const [size, setSize] = useState<36 | 72 | 108>(72);

  return (
    <div className="main-menu">
      <div className="menu-box">
        <h1 className="menu-title">⚔️ HEROES III</h1>
        <p className="menu-subtitle">SIPA EDITION</p>
        <div className="menu-inputs">
          <label>
            <span>Player 1</span>
            <input value={p1} onChange={e => setP1(e.target.value)} />
          </label>
          <label>
            <span>Player 2 (AI)</span>
            <input value={p2} onChange={e => setP2(e.target.value)} />
          </label>
          <label>
            <span>Map Size</span>
            <select value={size} onChange={e => setSize(Number(e.target.value) as 36 | 72 | 108)}>
              <option value={36}>Small (36×36)</option>
              <option value={72}>Medium (72×72)</option>
              <option value={108}>Large (108×108)</option>
            </select>
          </label>
        </div>
        <button className="btn-start" onClick={() => onStart([p1, p2], size)}>
          START GAME
        </button>
      </div>
    </div>
  );
}

function GameHUD() {
  const { players, currentPlayerId, turn, endTurn, phase, selectedTownId, setPhase } = useGameStore();
  const player = players[currentPlayerId];

  return (
    <div className="game-hud">
      <div className="hud-left">
        <span className="hud-turn">Turn {turn}</span>
        <span className="hud-player" style={{ color: player?.color }}>
          {player?.name}
        </span>
      </div>
      <div className="hud-resources">
        {player && <>
          <span>🪙{player.resources.gold}</span>
          <span>🪵{player.resources.wood}</span>
          <span>⚙️{player.resources.ore}</span>
          <span>💎{player.resources.crystal}</span>
          <span>💠{player.resources.gem}</span>
          <span>🔮{player.resources.mercury}</span>
          <span>🔥{player.resources.sulfur}</span>
        </>}
      </div>
      <div className="hud-right">
        {selectedTownId && (
          <button className="btn-hud" onClick={() => setPhase('town')}>🏰 Town</button>
        )}
        <button className="btn-hud btn-end-turn" onClick={endTurn}>END TURN ▶</button>
      </div>
    </div>
  );
}

export default function App() {
  const { phase, startNewGame, setPhase, selectedTownId } = useGameStore();
  const [started, setStarted] = useState(false);

  const handleStart = (names: string[], size: 36 | 72 | 108) => {
    startNewGame(names, size);
    setStarted(true);
  };

  if (!started) {
    return <MainMenu onStart={handleStart} />;
  }

  if (phase === 'combat') {
    return <CombatScreen />;
  }

  if (phase === 'town' && selectedTownId) {
    return (
      <div className="full-screen">
        <TownScreen />
      </div>
    );
  }

  return (
    <div className="game-container">
      <GameHUD />
      <div className="map-area">
        <AdventureMap />
      </div>
      <HeroPanel />
    </div>
  );
}
