import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, Target, Shield, Zap, Crosshair } from 'lucide-react';
import './App.css';

// Import assets (In a real Vite project, these would be indexed correctly)
import bgImg from './assets/bg.png';
import astraImg from './assets/astra.png';
import rexImg from './assets/rex.png';
import vyroImg from './assets/vyro.png';
import nyxImg from './assets/nyx.png';

const CHARACTERS = [
  { id: 'astra', name: 'Astra', title: 'Speed Specialist', speed: 95, accuracy: 70, energy: 60, color: 'var(--neon-blue)', image: astraImg },
  { id: 'rex', name: 'Rex', title: 'Accuracy Expert', speed: 60, accuracy: 95, energy: 70, color: 'var(--neon-pink)', image: rexImg },
  { id: 'vyro', name: 'VYRO', title: 'Android Tank', speed: 40, accuracy: 65, energy: 100, color: 'var(--neon-purple)', image: vyroImg },
  { id: 'nyx', name: 'Nyx', title: 'Stealth Assassin', speed: 85, accuracy: 85, energy: 50, color: '#fff', image: nyxImg }
];

const BLASTERS = [
  { id: 'pulse', name: 'Pulse Rifle', damage: 60, speed: 80, energy: 70 },
  { id: 'sniper', name: 'Railgun', damage: 100, speed: 20, energy: 90 },
  { id: 'plasma', name: 'Plasma Cannon', damage: 85, speed: 50, energy: 100 }
];

const Particles = () => {
  return (
    <div id="particles">
       {Array.from({ length: 40 }).map((_, i) => (
         <div key={i} style={{
           position: 'absolute',
           width: Math.random() * 4 + 'px',
           height: Math.random() * 4 + 'px',
           background: Math.random() > 0.5 ? 'var(--neon-blue)' : 'var(--neon-purple)',
           borderRadius: '50%',
           top: Math.random() * 100 + '%',
           left: Math.random() * 100 + '%',
           opacity: Math.random() * 0.5 + 0.2,
           boxShadow: '0 0 10px currentColor',
           animation: `float ${Math.random() * 5 + 3}s linear infinite alternate`
         }} />
       ))}
    </div>
  );
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedChar, setSelectedChar] = useState(0);
  const [selectedBlaster, setSelectedBlaster] = useState(0);
  
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [level, setLevel] = useState(1);
  const [targetsHitInLevel, setTargetsHitInLevel] = useState(0);
  const [targetPos, setTargetPos] = useState({ top: '50%', left: '50%' });
  const [isShooting, setIsShooting] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [laserTrail, setLaserTrail] = useState(null);

  const targetsToLevelUp = 5;

  const moveTarget = useCallback(() => {
    // Increase difficulty: smaller area and faster movement at higher levels
    const margin = 15;
    setTargetPos({
      top: margin + Math.random() * (100 - 2 * margin) + '%',
      left: margin + Math.random() * (100 - 2 * margin) + '%'
    });
  }, []);

  useEffect(() => {
    if (currentScreen === 'gameplay') {
      const timer = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setCurrentScreen('results');
            return 0;
          }
          return t - 1;
        });
      }, 1000);

      // Auto-move target periodically if level > 1
      let targetTimer;
      if (level > 1) {
        const speed = Math.max(800, 2000 - (level * 300));
        targetTimer = setInterval(moveTarget, speed);
      }

      return () => {
        clearInterval(timer);
        if (targetTimer) clearInterval(targetTimer);
      };
    }
  }, [currentScreen, level, moveTarget]);

  const handleHitTarget = (e) => {
    e.stopPropagation();
    
    // Shoot animation
    setIsShooting(true);
    setTimeout(() => setIsShooting(false), 150);

    // Laser trail
    const rect = e.currentTarget.getBoundingClientRect();
    setLaserTrail({ x: e.clientX, y: e.clientY });
    setTimeout(() => setLaserTrail(null), 100);

    setScore(s => s + (100 * level));
    setTargetsHitInLevel(prev => {
      const next = prev + 1;
      if (next >= targetsToLevelUp) {
        handleLevelUp();
        return 0;
      }
      return next;
    });
    
    moveTarget();
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const handleLevelUp = () => {
    setLevel(prev => prev + 1);
    setTimeLeft(prev => prev + 10); // Bonus time
    setShowLevelUp(true);
    setTimeout(() => setShowLevelUp(false), 2000);
  };

  const handleMiss = () => {
    setIsShooting(true);
    setTimeout(() => setIsShooting(false), 150);
  };

  const renderHome = () => (
    <div className="screen menu-container" style={{ justifyContent: 'center' }}>
      <div className="title-container">
        <h1 className="title-first">NEON STRIKE</h1>
        <h2 className="title-second">ARENA</h2>
      </div>
      <button className="main-nav-btn glowing-border" onClick={() => setCurrentScreen('characters')}>START GAME</button>
      <button className="main-nav-btn">LEADERBOARD</button>
      <button className="main-nav-btn">SETTINGS</button>
    </div>
  );

  const renderCharacters = () => (
    <div className="screen character-screen">
      <div className="header-bar">
        <button className="back-btn" onClick={() => setCurrentScreen('home')}>
          <ChevronLeft /> BACK
        </button>
        <h3 className="glowing-text">SELECT OPERATIVE</h3>
        <div style={{width:80}}></div>
      </div>

      <div className="carousel">
        {CHARACTERS.map((char, idx) => (
          <div 
            key={char.id} 
            className={`glass-panel character-card ${selectedChar === idx ? 'active' : ''}`}
            onClick={() => setSelectedChar(idx)}
          >
            <div className="char-portrait-container">
              <img src={char.image} alt={char.name} className="char-portrait-img" />
              <div className="char-glow" style={{ '--glow-color': char.color }}></div>
            </div>
            <h3 className="char-name" style={{ color: char.color }}>{char.name}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{char.title}</span>
            
            <div className="char-stats">
              <div className="stat-row"><span>SPEED</span><span>{char.speed}</span></div>
              <div className="stat-bar-bg"><div className="stat-bar-fill" style={{width: `${char.speed}%`, background: char.color}}></div></div>
              
              <div className="stat-row"><span>ACCURACY</span><span>{char.accuracy}</span></div>
              <div className="stat-bar-bg"><div className="stat-bar-fill" style={{width: `${char.accuracy}%`, background: char.color}}></div></div>
            </div>
          </div>
        ))}
      </div>

      <button className="action-btn" onClick={() => setCurrentScreen('loadout')}>CONFIRM OPERATIVE</button>
    </div>
  );

  const renderLoadout = () => (
    <div className="screen loadout-screen">
      <div className="header-bar">
        <button className="back-btn" onClick={() => setCurrentScreen('characters')}>
          <ChevronLeft /> BACK
        </button>
        <h3 className="glowing-text purple">SELECT BLASTER</h3>
        <div style={{width:80}}></div>
      </div>

      <div className="carousel">
        {BLASTERS.map((blaster, idx) => (
          <div 
            key={blaster.id} 
            className={`glass-panel character-card ${selectedBlaster === idx ? 'active' : ''}`}
            onClick={() => setSelectedBlaster(idx)}
            style={{ height: '300px' }}
          >
            <div className="blaster-icon">
               <Zap size={48} color={selectedBlaster === idx ? 'var(--neon-blue)' : 'rgba(255,255,255,0.2)'}/>
            </div>
            <h3 className="char-name" style={{ marginBottom: '20px' }}>{blaster.name}</h3>
            
            <div className="char-stats">
              <div className="stat-row"><span>DAMAGE</span><span>{blaster.damage}</span></div>
              <div className="stat-bar-bg"><div className="stat-bar-fill" style={{width: `${blaster.damage}%`}}></div></div>
            </div>
          </div>
        ))}
      </div>

      <button className="action-btn" style={{borderColor: 'var(--neon-blue)', background: 'rgba(0,229,255,0.2)'}} onClick={() => {
        setScore(0);
        setTimeLeft(30);
        setLevel(1);
        setTargetsHitInLevel(0);
        setTargetPos({ top: '50%', left: '50%' });
        setCurrentScreen('gameplay');
      }}>DEPLOY MISSION</button>
    </div>
  );

  const renderGameplay = () => {
    const activeChar = CHARACTERS[selectedChar];
    return (
      <div className="screen gameplay-screen" onClick={handleMiss} style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="gameplay-overlay"></div>
        
        {/* HUD */}
        <div className="hud-container-new">
          <div className="hud-top-left">
            <div className="score-label">SCORE</div>
            <div className="score-value">{score}</div>
          </div>
          
          <div className="hud-top-center">
            <div className={`level-indicator ${showLevelUp ? 'level-up-anim' : ''}`}>
              LEVEL {level}
            </div>
          </div>

          <div className="hud-top-right">
            <div className="timer-label">TIME</div>
            <div className={`timer-value ${timeLeft < 10 ? 'low-time' : ''}`}>
              00:{timeLeft.toString().padStart(2, '0')}
            </div>
          </div>

          {/* Target */}
          <div 
            className="game-target" 
            style={{ 
              top: targetPos.top, 
              left: targetPos.left,
              transform: `translate(-50%, -50%) scale(${Math.max(0.6, 1.2 - level * 0.1)})`
            }} 
            onClick={handleHitTarget}
          >
            <div className="target-core"></div>
            <div className="target-ring"></div>
            <div className="target-pulse"></div>
          </div>

          {/* Character Action Rendering */}
          <div className={`character-game-view ${isShooting ? 'shooting' : ''}`}>
            <img src={activeChar.image} alt={activeChar.name} className="game-char-img" />
            <div className="muzzle-flash" style={{ backgroundColor: activeChar.color }}></div>
          </div>

          {/* Energy Bar */}
          <div className="hud-bottom-left">
             <div className="energy-bar-container">
                <div className="energy-label">ENERGY</div>
                <div className="energy-total">
                   <div className="energy-fill" style={{ width: '80%', background: activeChar.color }}></div>
                </div>
             </div>
          </div>

          <div className="crosshair-fixed">
             <Crosshair size={40} color="var(--neon-pink)" />
          </div>
        </div>

        {showLevelUp && (
          <div className="level-up-text">
            LEVEL UP!
            <span>BONUS TIME +10S</span>
          </div>
        )}

        {laserTrail && (
          <div className="laser-trail" style={{ 
            '--x': `${laserTrail.x}px`, 
            '--y': `${laserTrail.y}px`,
            '--color': activeChar.color 
          }}></div>
        )}
      </div>
    );
  };

  const renderResults = () => (
    <div className="screen results-screen">
      <h1 className="title-first" style={{ fontSize: '3rem', marginBottom: '20px' }}>MISSION COMPLETE</h1>
      <div style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>FINAL SCORE</div>
      <h2 className="glowing-text-pink" style={{ fontSize: '5rem', margin: '10px 0 30px' }}>{score}</h2>
      
      <div className="stats-grid">
         <div className="stat-card">
            <span>LEVEL REACHED</span>
            <strong>{level}</strong>
         </div>
         <div className="stat-card">
            <span>ACCURACY</span>
            <strong>88%</strong>
         </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', marginTop: '40px' }}>
        <button className="action-btn" onClick={() => setCurrentScreen('home')}>HOME</button>
        <button className="action-btn" style={{borderColor: 'var(--neon-blue)', background: 'rgba(0,229,255,0.2)'}} onClick={() => {
          setScore(0);
          setTimeLeft(30);
          setLevel(1);
          setTargetsHitInLevel(0);
          setCurrentScreen('gameplay');
        }}>RETRY</button>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <Particles />
      {currentScreen === 'home' && renderHome()}
      {currentScreen === 'characters' && renderCharacters()}
      {currentScreen === 'loadout' && renderLoadout()}
      {currentScreen === 'gameplay' && renderGameplay()}
      {currentScreen === 'results' && renderResults()}
    </div>
  );
}
