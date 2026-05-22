export type GameState = 'menu' | 'countdown' | 'playing' | 'paused' | 'gameover';
export type AnimationType = 'idle' | 'walk' | 'jump' | 'attack' | 'defend' | 'hurt' | 'defeat';
export type MechaType = 'blaze' | 'frost';

export interface MechaStats {
  maxHealth: number;
  maxEnergy: number;
  attackDamage: number;
  specialDamage: number;
  defenseReduction: number;
  specialEnergyCost: number;
  moveSpeed: number;
  jumpForce: number;
}

export interface MechaState {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  health: number;
  energy: number;
  isGrounded: boolean;
  isAttacking: boolean;
  isDefending: boolean;
  isStunned: boolean;
  facingRight: boolean;
  animationFrame: number;
  animationType: AnimationType;
  stunTimer: number;
  attackCooldown: number;
  specialCooldown: number;
  type: MechaType;
}

export interface Controls {
  moveLeft: string;
  moveRight: string;
  jump: string;
  attack: string;
  defend: string;
  special: string;
}

export interface GameConfig {
  gravity: number;
  groundY: number;
  attackRange: number;
  specialRange: number;
  energyRecoveryRate: number;
  frameRate: number;
}

export const GAME_CONFIG: GameConfig = {
  gravity: 0.5,
  groundY: 400,
  attackRange: 80,
  specialRange: 120,
  energyRecoveryRate: 5,
  frameRate: 60
};

export const MECHA_STATS: Record<MechaType, MechaStats> = {
  blaze: {
    maxHealth: 100,
    maxEnergy: 100,
    attackDamage: 10,
    specialDamage: 25,
    defenseReduction: 0.5,
    specialEnergyCost: 30,
    moveSpeed: 5,
    jumpForce: -12
  },
  frost: {
    maxHealth: 100,
    maxEnergy: 100,
    attackDamage: 10,
    specialDamage: 25,
    defenseReduction: 0.5,
    specialEnergyCost: 30,
    moveSpeed: 5,
    jumpForce: -12
  }
};

export const PLAYER_CONTROLS: Record<1 | 2, Controls> = {
  1: {
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    jump: 'KeyW',
    attack: 'KeyJ',
    defend: 'KeyK',
    special: 'KeyL'
  },
  2: {
    moveLeft: 'ArrowLeft',
    moveRight: 'ArrowRight',
    jump: 'ArrowUp',
    attack: 'Numpad1',
    defend: 'Numpad2',
    special: 'Numpad3'
  }
};
