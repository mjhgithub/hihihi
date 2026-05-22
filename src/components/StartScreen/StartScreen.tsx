import React from 'react';
import { useGameStore } from '../../stores/gameStore';

export const StartScreen: React.FC = () => {
  const { startGame } = useGameStore();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-gray-900 via-purple-900 to-gray-900">
      <div className="text-center mb-12">
        <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400 mb-4 animate-pulse">
          像素风机甲对战
        </h1>
        <p className="text-xl text-gray-300 mb-2">MECHA BATTLE</p>
        <p className="text-lg text-cyan-400">经典像素格斗游戏</p>
      </div>

      <div className="mb-12 flex gap-8">
        <div className="text-center">
          <div 
            className="w-32 h-32 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg mb-4 flex items-center justify-center border-4 border-red-400"
            style={{ 
              boxShadow: '0 0 20px rgba(255, 69, 0, 0.5)',
              imageRendering: 'pixelated'
            }}
          >
            <div className="text-6xl">🔥</div>
          </div>
          <h3 className="text-2xl font-bold text-red-400 mb-2">烈焰机甲</h3>
          <p className="text-sm text-gray-400">Blaze Mecha</p>
          <p className="text-xs text-gray-500 mt-2">攻击力: 高</p>
          <p className="text-xs text-gray-500">防御力: 中</p>
        </div>

        <div className="text-4xl font-bold text-yellow-400 self-center animate-bounce">
          VS
        </div>

        <div className="text-center">
          <div 
            className="w-32 h-32 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg mb-4 flex items-center justify-center border-4 border-cyan-400"
            style={{ 
              boxShadow: '0 0 20px rgba(0, 206, 209, 0.5)',
              imageRendering: 'pixelated'
            }}
          >
            <div className="text-6xl">❄️</div>
          </div>
          <h3 className="text-2xl font-bold text-cyan-400 mb-2">冰霜机甲</h3>
          <p className="text-sm text-gray-400">Frost Mecha</p>
          <p className="text-xs text-gray-500 mt-2">攻击力: 中</p>
          <p className="text-xs text-gray-500">防御力: 高</p>
        </div>
      </div>

      <button
        onClick={startGame}
        className="px-12 py-4 bg-gradient-to-r from-cyan-500 to-pink-500 text-white text-2xl font-bold rounded-lg hover:from-cyan-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 shadow-lg"
        style={{
          boxShadow: '0 0 30px rgba(0, 255, 255, 0.5)'
        }}
      >
        开始战斗
      </button>

      <div className="mt-12 text-center">
        <h4 className="text-lg font-bold text-yellow-400 mb-4">操作说明</h4>
        
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div className="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
            <h5 className="text-red-400 font-bold mb-2">玩家 1 (烈焰机甲)</h5>
            <div className="space-y-1 text-gray-300">
              <p>W - 跳跃</p>
              <p>A - 左移</p>
              <p>D - 右移</p>
              <p>J - 普通攻击</p>
              <p>K - 防御</p>
              <p>L - 特殊攻击</p>
            </div>
          </div>

          <div className="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
            <h5 className="text-cyan-400 font-bold mb-2">玩家 2 (冰霜机甲)</h5>
            <div className="space-y-1 text-gray-300">
              <p>↑ - 跳跃</p>
              <p>← - 左移</p>
              <p>→ - 右移</p>
              <p>1 - 普通攻击</p>
              <p>2 - 防御</p>
              <p>3 - 特殊攻击</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-xs text-gray-500">
        <p>特殊攻击消耗能量，能量自动恢复</p>
        <p>先击败对手获胜!</p>
      </div>
    </div>
  );
};
