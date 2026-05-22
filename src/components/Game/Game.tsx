import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { GameCanvas } from '../GameCanvas/GameCanvas';
import { StartScreen } from '../StartScreen/StartScreen';

export const Game: React.FC = () => {
  const { gameState, resetGame } = useGameStore();

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div>
        {gameState === 'menu' ? (
          <StartScreen />
        ) : (
          <div className="flex flex-col items-center">
            <GameCanvas />
            
            {gameState === 'playing' && (
              <div className="mt-4 text-center">
                <p className="text-cyan-400 text-lg font-bold mb-2">战斗开始!</p>
                <p className="text-gray-400 text-sm">击败对手获得胜利</p>
              </div>
            )}

            {(gameState === 'gameover' || gameState === 'playing') && (
              <button
                onClick={resetGame}
                className="mt-4 px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold rounded-lg hover:from-pink-600 hover:to-purple-600 transform hover:scale-105 transition-all duration-200"
              >
                返回主菜单
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
