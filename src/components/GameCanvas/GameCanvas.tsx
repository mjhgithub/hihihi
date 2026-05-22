import React, { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { GameEngine } from '../../game/engine/GameEngine';
import { SpriteRenderer } from '../../game/renderer/SpriteRenderer';
import { MECHA_STATS, GAME_CONFIG } from '../../types/game';

export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);
  const spriteRendererRef = useRef<SpriteRenderer | null>(null);
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const {
    gameState,
    player1,
    player2,
    countdown,
    winner,
    updatePlayer1,
    updatePlayer2,
    decreaseCountdown,
    setWinner,
    recoverEnergy
  } = useGameStore();

  useEffect(() => {
    gameEngineRef.current = new GameEngine();
    spriteRendererRef.current = new SpriteRenderer();
  }, []);

  const drawBackground = useCallback((ctx: CanvasRenderingContext2D) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 500);
    gradient.addColorStop(0, '#0D0221');
    gradient.addColorStop(0.5, '#1A0A2E');
    gradient.addColorStop(1, '#16082A');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 500);

    ctx.fillStyle = '#1a1a2e';
    for (let i = 0; i < 12; i++) {
      const x = i * 80;
      const height = 80 + Math.random() * 120;
      ctx.fillRect(x, 500 - height, 60, height);
      
      ctx.fillStyle = '#FFD700';
      for (let j = 0; j < 3; j++) {
        const windowY = 500 - height + 20 + j * 25;
        if (Math.random() > 0.3) {
          ctx.fillRect(x + 10, windowY, 12, 16);
          ctx.fillRect(x + 35, windowY, 12, 16);
        }
      }
      ctx.fillStyle = '#1a1a2e';
    }

    ctx.fillStyle = '#39FF14';
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 8; i++) {
      const x = 50 + i * 100;
      const y = 200 + Math.sin(i * 0.8) * 30;
      ctx.fillRect(x, y, 4, 60);
    }
    ctx.globalAlpha = 1.0;

    ctx.fillStyle = '#2D2D2D';
    ctx.fillRect(0, 460, 800, 40);
    
    ctx.fillStyle = '#4A4A4A';
    for (let i = 0; i < 40; i++) {
      ctx.fillRect(i * 20, 460, 18, 4);
    }
    
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 462, 800, 2);

    ctx.fillStyle = '#FF1493';
    ctx.globalAlpha = 0.2;
    ctx.fillRect(0, 480, 200, 20);
    ctx.fillRect(600, 480, 200, 20);
    ctx.globalAlpha = 1.0;
  }, []);

  const gameLoop = useCallback((timestamp: number) => {
    if (!canvasRef.current || !gameEngineRef.current || !spriteRendererRef.current) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const deltaTime = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 1000 : 1 / 60;
    lastTimeRef.current = timestamp;

    ctx.imageSmoothingEnabled = false;

    drawBackground(ctx);

    const currentPlayer1 = useGameStore.getState().player1;
    const currentPlayer2 = useGameStore.getState().player2;
    const currentGameState = useGameStore.getState().gameState;

    if (currentGameState === 'playing') {
      gameEngineRef.current.update(
        deltaTime,
        currentPlayer1,
        currentPlayer2,
        useGameStore.getState().updatePlayer1,
        useGameStore.getState().updatePlayer2,
        deltaTime
      );

      useGameStore.getState().recoverEnergy(deltaTime);

      if (gameEngineRef.current.getCombatSystem().isDefeated(currentPlayer1)) {
        setWinner(2);
      } else if (gameEngineRef.current.getCombatSystem().isDefeated(currentPlayer2)) {
        setWinner(1);
      }
    }

    spriteRendererRef.current.drawMecha(ctx, currentPlayer1, 800, 500);
    spriteRendererRef.current.drawMecha(ctx, currentPlayer2, 800, 500);

    const p1HealthBarX = 20;
    const p1HealthBarY = 20;
    spriteRendererRef.current.drawHealthBar(
      ctx,
      currentPlayer1.health,
      MECHA_STATS[currentPlayer1.type].maxHealth,
      p1HealthBarX,
      p1HealthBarY,
      200,
      '#FF4500'
    );
    spriteRendererRef.current.drawEnergyBar(
      ctx,
      currentPlayer1.energy,
      MECHA_STATS[currentPlayer1.type].maxEnergy,
      p1HealthBarX,
      p1HealthBarY + 16,
      200
    );

    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('P1', p1HealthBarX, p1HealthBarY - 4);

    const p2HealthBarX = 580;
    const p2HealthBarY = 20;
    spriteRendererRef.current.drawHealthBar(
      ctx,
      currentPlayer2.health,
      MECHA_STATS[currentPlayer2.type].maxHealth,
      p2HealthBarX,
      p2HealthBarY,
      200,
      '#00CED1'
    );
    spriteRendererRef.current.drawEnergyBar(
      ctx,
      currentPlayer2.energy,
      MECHA_STATS[currentPlayer2.type].maxEnergy,
      p2HealthBarX,
      p2HealthBarY + 16,
      200
    );

    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('P2', p2HealthBarX, p2HealthBarY - 4);

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [drawBackground, setWinner]);

  useEffect(() => {
    if (gameState === 'playing' || gameState === 'countdown') {
      lastTimeRef.current = 0;
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, gameLoop]);

  useEffect(() => {
    if (gameState === 'countdown') {
      const timer = setInterval(() => {
        decreaseCountdown();
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState, decreaseCountdown]);

  return (
    <div className="relative inline-block">
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="border-4 border-gray-800"
        style={{ 
          imageRendering: 'pixelated',
          borderRadius: '8px',
          boxShadow: '0 0 20px rgba(57, 255, 20, 0.3)'
        }}
      />
      
      {gameState === 'countdown' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="text-9xl font-bold text-cyan-400 animate-pulse">
            {countdown}
          </div>
        </div>
      )}

      {gameState === 'gameover' && winner && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70">
          <div className="text-6xl font-bold text-yellow-400 mb-8 animate-bounce">
            {winner === 1 ? 'P1 胜利!' : 'P2 胜利!'}
          </div>
          <div className="text-2xl text-white mb-4">
            恭喜 {winner === 1 ? '烈焰机甲' : '冰霜机甲'} 获胜!
          </div>
        </div>
      )}
    </div>
  );
};
