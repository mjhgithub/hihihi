# 像素风机甲对战游戏 - 技术架构文档

## 1. 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | React | 18.x |
| 构建工具 | Vite | 5.x |
| 语言 | TypeScript | 5.x |
| 样式 | Tailwind CSS | 3.x |
| 状态管理 | Zustand | 4.x |
| 游戏渲染 | Canvas 2D API | - |

## 2. 项目架构

```
src/
├── components/          # React 组件
│   ├── Game/           # 游戏主组件
│   ├── GameCanvas/     # Canvas 渲染组件
│   ├── HUD/            # 游戏UI (生命条、能量条)
│   └── StartScreen/    # 开始界面
├── game/               # 核心游戏逻辑
│   ├── engine/         # 游戏引擎
│   │   ├── GameEngine.ts      # 主游戏循环
│   │   ├── InputManager.ts    # 输入管理
│   │   └── PhysicsEngine.ts   # 物理引擎
│   ├── entities/       # 游戏实体
│   │   ├── Mecha.ts            # 机甲基类
│   │   ├── BlazeMecha.ts       # 烈焰机甲
│   │   └── FrostMecha.ts       # 冰霜机甲
│   ├── systems/       # 游戏系统
│   │   ├── CombatSystem.ts    # 战斗系统
│   │   ├── AnimationSystem.ts # 动画系统
│   │   └── CollisionSystem.ts # 碰撞系统
│   └── renderer/      # 渲染器
│       ├── SpriteRenderer.ts  # 精灵渲染
│       └── EffectsRenderer.ts  # 特效渲染
├── assets/            # 静态资源
│   └── sprites/       # 像素精灵图
├── stores/            # Zustand 状态
│   └── gameStore.ts   # 游戏状态管理
├── hooks/             # 自定义 Hooks
│   └── useGameLoop.ts # 游戏循环Hook
├── types/             # TypeScript 类型
│   └── game.ts        # 游戏类型定义
└── utils/             # 工具函数
    └── math.ts         # 数学计算
```

## 3. 核心类设计

### 3.1 游戏引擎 (GameEngine)

```typescript
class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lastTime: number;
  private isRunning: boolean;

  // 主循环
  update(deltaTime: number): void;
  render(): void;
  start(): void;
  stop(): void;
}
```

### 3.2 机甲实体 (Mecha)

```typescript
interface MechaState {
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
}

class Mecha {
  state: MechaState;
  stats: MechaStats;

  update(deltaTime: number): void;
  moveLeft(): void;
  moveRight(): void;
  jump(): void;
  attack(): void;
  specialAttack(): void;
  defend(): void;
  takeDamage(amount: number): void;
}
```

### 3.3 战斗系统 (CombatSystem)

```typescript
class CombatSystem {
  checkAttackCollision(attacker: Mecha, defender: Mecha): boolean;
  calculateDamage(attackType: AttackType, defender: Mecha): number;
  applyDamage(target: Mecha, damage: number): void;
  applyStun(target: Mecha, duration: number): void;
}
```

## 4. 状态管理

```typescript
interface GameStore {
  // 游戏状态
  gameState: 'menu' | 'countdown' | 'playing' | 'paused' | 'gameover';
  winner: 1 | 2 | null;

  // 机甲状态
  player1: MechaState;
  player2: MechaState;

  // 时间
  countdown: number;
  gameTime: number;

  // 动作
  startGame(): void;
  resetGame(): void;
  setWinner(player: 1 | 2): void;
  updatePlayer1(state: Partial<MechaState>): void;
  updatePlayer2(state: Partial<MechaState>): void;
}
```

## 5. 精灵渲染方案

### 5.1 像素精灵生成
使用 Canvas 绘制程序化像素精灵，无需外部图片资源：

```typescript
const drawMechaSprite = (
  ctx: CanvasRenderingContext2D,
  type: 'blaze' | 'frost',
  frame: number,
  x: number,
  y: number
) => {
  // 程序化绘制像素机甲
  // 根据 frame 绘制不同动画帧
};
```

### 5.2 动画帧结构
```typescript
const ANIMATIONS = {
  idle: [0, 1, 2, 3],      // 待机
  walk: [4, 5, 6, 7],      // 移动
  jump: [8, 9, 10],        // 跳跃
  attack: [11, 12, 13],    // 攻击
  defend: [14, 15],        // 防御
  hurt: [16, 17],          // 受击
  defeat: [18, 19, 20]     // 失败
};
```

## 6. 输入处理

```typescript
const CONTROLS = {
  player1: {
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    jump: 'KeyW',
    attack: 'KeyJ',
    defend: 'KeyK',
    special: 'KeyL'
  },
  player2: {
    moveLeft: 'ArrowLeft',
    moveRight: 'ArrowRight',
    jump: 'ArrowUp',
    attack: 'Numpad1',
    defend: 'Numpad2',
    special: 'Numpad3'
  }
};
```

## 7. 物理参数

```typescript
const PHYSICS = {
  GRAVITY: 0.5,
  MOVE_SPEED: 5,
  JUMP_FORCE: -12,
  GROUND_Y: 400,
  ATTACK_RANGE: 80,
  SPECIAL_RANGE: 120
};

const MECHA_STATS = {
  blaze: {
    maxHealth: 100,
    maxEnergy: 100,
    attackDamage: 10,
    specialDamage: 25,
    defenseReduction: 0.5
  },
  frost: {
    maxHealth: 100,
    maxEnergy: 100,
    attackDamage: 10,
    specialDamage: 25,
    defenseReduction: 0.5
  }
};
```

## 8. 渲染流程

```
游戏循环 (60 FPS)
    ↓
┌─────────────────────────────────┐
│ 1. 处理输入                      │
│ 2. 更新物理 (重力、速度)          │
│ 3. 更新机甲状态                   │
│ 4. 检测碰撞                      │
│ 5. 处理战斗逻辑                   │
│ 6. 更新动画帧                     │
└─────────────────────────────────┘
    ↓
┌─────────────────────────────────┐
│ 渲染阶段                         │
│ 1. 清除画布                      │
│ 2. 绘制背景                       │
│ 3. 绘制地面                       │
│ 4. 绘制机甲                       │
│ 5. 绘制特效                       │
│ 6. 绘制UI                        │
└─────────────────────────────────┘
    ↓
请求下一帧
```

## 9. 组件结构

```mermaid
graph TD
    App --> Game
    Game --> GameCanvas
    Game --> HUD
    GameCanvas --> StartScreen
    GameCanvas --> BattleArena
    HUD --> HealthBar
    HUD --> EnergyBar
    HUD --> Timer
    HUD --> GameStatus
```

## 10. 文件清单

| 文件路径 | 描述 |
|---------|------|
| `src/App.tsx` | 应用入口 |
| `src/main.tsx` | React 渲染入口 |
| `src/components/Game/Game.tsx` | 游戏主组件 |
| `src/components/GameCanvas/GameCanvas.tsx` | Canvas渲染组件 |
| `src/components/HUD/HUD.tsx` | 游戏UI组件 |
| `src/game/engine/GameEngine.ts` | 游戏引擎 |
| `src/game/entities/Mecha.ts` | 机甲实体类 |
| `src/game/systems/CombatSystem.ts` | 战斗系统 |
| `src/stores/gameStore.ts` | Zustand状态管理 |
| `src/types/game.ts` | 类型定义 |
