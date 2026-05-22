import { create } from 'zustand';
import { GameState, MechaState, MechaType, MECHA_STATS, GAME_CONFIG } from '../types/game';

interface GameStore {
  gameState: GameState;
  winner: 1 | 2 | null;
  countdown: number;
  gameTime: number;
  player1: MechaState;
  player2: MechaState;

  startGame: () => void;
  resetGame: () => void;
  setGameState: (state: GameState) => void;
  setWinner: (player: 1 | 2 | null) => void;
  updatePlayer1: (updates: Partial<MechaState>) => void;
  updatePlayer2: (updates: Partial<MechaState>) => void;
  decreaseCountdown: () => void;
  updateGameTime: (delta: number) => void;
  recoverEnergy: (delta: number) => void;
}

const createInitialMecha = (type: MechaType, startX: number): MechaState => {
  const stats = MECHA_STATS[type];
  return {
    x: startX,
    y: GAME_CONFIG.groundY,
    velocityX: 0,
    velocityY: 0,
    health: stats.maxHealth,
    energy: stats.maxEnergy,
    isGrounded: true,
    isAttacking: false,
    isDefending: false,
    isStunned: false,
    facingRight: type === 'blaze',
    animationFrame: 0,
    animationType: 'idle',
    stunTimer: 0,
    attackCooldown: 0,
    specialCooldown: 0,
    type
  };
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: 'menu',
  winner: null,
  countdown: 3,
  gameTime: 0,
  player1: createInitialMecha('blaze', 150),
  player2: createInitialMecha('frost', 650),

  startGame: () => {
    set({
      gameState: 'countdown',
      countdown: 3,
      winner: null
    });
  },

  resetGame: () => {
    set({
      gameState: 'menu',
      winner: null,
      countdown: 3,
      gameTime: 0,
      player1: createInitialMecha('blaze', 150),
      player2: createInitialMecha('frost', 650)
    });
  },

  setGameState: (state) => set({ gameState: state }),

  setWinner: (player) => set({ winner: player, gameState: 'gameover' }),

  updatePlayer1: (updates) => {
    const { player1 } = get();
    set({
      player1: { ...player1, ...updates }
    });
  },

  updatePlayer2: (updates) => {
    const { player2 } = get();
    set({
      player2: { ...player2, ...updates }
    });
  },

  decreaseCountdown: () => {
    const { countdown } = get();
    if (countdown > 0) {
      set({ countdown: countdown - 1 });
      if (countdown === 1) {
        set({ gameState: 'playing' });
      }
    }
  },

  updateGameTime: (delta) => {
    set((state) => ({ gameTime: state.gameTime + delta }));
  },

  recoverEnergy: (delta) => {
    const recoveryAmount = GAME_CONFIG.energyRecoveryRate * delta;
    set((state) => ({
      player1: {
        ...state.player1,
        energy: Math.min(state.player1.energy + recoveryAmount, MECHA_STATS[state.player1.type].maxEnergy)
      },
      player2: {
        ...state.player2,
        energy: Math.min(state.player2.energy + recoveryAmount, MECHA_STATS[state.player2.type].maxEnergy)
      }
    }));
  }
}));
