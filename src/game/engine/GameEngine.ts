import { GAME_CONFIG, MechaState, MECHA_STATS } from '../../types/game';

export class InputManager {
  private keys: Set<string> = new Set();
  private prevKeys: Set<string> = new Set();

  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  isKeyPressed(code: string): boolean {
    return this.keys.has(code);
  }

  isKeyJustPressed(code: string): boolean {
    return this.keys.has(code) && !this.prevKeys.has(code);
  }

  update() {
    this.prevKeys = new Set(this.keys);
  }

  clear() {
    this.keys.clear();
    this.prevKeys.clear();
  }
}

export class PhysicsEngine {
  updateMecha(mecha: MechaState) {
    if (!mecha.isGrounded) {
      mecha.velocityY += GAME_CONFIG.gravity;
    }

    mecha.x += mecha.velocityX;
    mecha.y += mecha.velocityY;

    if (mecha.y >= GAME_CONFIG.groundY) {
      mecha.y = GAME_CONFIG.groundY;
      mecha.velocityY = 0;
      mecha.isGrounded = true;
    }

    mecha.x = Math.max(20, Math.min(780, mecha.x));
  }

  applyKnockback(mecha: MechaState, direction: number, force: number) {
    mecha.velocityX = direction * force;
  }
}

export class CombatSystem {
  checkAttackCollision(
    attacker: MechaState,
    defender: MechaState,
    range: number
  ): boolean {
    const distance = Math.abs(attacker.x - defender.x);
    return distance <= range && Math.abs(attacker.y - defender.y) < 60;
  }

  calculateDamage(
    baseDamage: number,
    isDefending: boolean
  ): number {
    if (isDefending) {
      return Math.floor(baseDamage * 0.5);
    }
    return baseDamage;
  }

  applyDamage(mecha: MechaState, damage: number) {
    mecha.health = Math.max(0, mecha.health - damage);
    mecha.animationType = 'hurt';
    mecha.animationFrame = 0;
  }

  applyStun(mecha: MechaState, duration: number) {
    mecha.isStunned = true;
    mecha.stunTimer = duration;
    mecha.animationType = 'hurt';
  }

  isDefeated(mecha: MechaState): boolean {
    return mecha.health <= 0;
  }

  canUseSpecial(mecha: MechaState): boolean {
    const stats = MECHA_STATS[mecha.type];
    return mecha.energy >= stats.specialEnergyCost && mecha.specialCooldown <= 0;
  }

  useSpecialAttack(mecha: MechaState) {
    const stats = MECHA_STATS[mecha.type];
    mecha.energy -= stats.specialEnergyCost;
    mecha.specialCooldown = 30;
  }
}

export class GameEngine {
  private inputManager: InputManager;
  private physicsEngine: PhysicsEngine;
  private combatSystem: CombatSystem;
  private animationTimer: number = 0;
  private energyTimer: number = 0;

  constructor() {
    this.inputManager = new InputManager();
    this.physicsEngine = new PhysicsEngine();
    this.combatSystem = new CombatSystem();
  }

  getInputManager(): InputManager {
    return this.inputManager;
  }

  getCombatSystem(): CombatSystem {
    return this.combatSystem;
  }

  update(
    deltaTime: number,
    player1: MechaState,
    player2: MechaState,
    onUpdatePlayer1: (updates: Partial<MechaState>) => void,
    onUpdatePlayer2: (updates: Partial<MechaState>) => void,
    energyRecoveryDelta: number
  ) {
    this.inputManager.update();
    this.animationTimer += deltaTime;
    this.energyTimer += deltaTime;

    const p1Updates: Partial<MechaState> = {};
    const p2Updates: Partial<MechaState> = {};

    if (player1.stunTimer > 0) {
      p1Updates.stunTimer = player1.stunTimer - deltaTime * 60;
      if (player1.stunTimer <= deltaTime * 60) {
        p1Updates.isStunned = false;
        p1Updates.stunTimer = 0;
      }
    }

    if (player2.stunTimer > 0) {
      p2Updates.stunTimer = player2.stunTimer - deltaTime * 60;
      if (player2.stunTimer <= deltaTime * 60) {
        p2Updates.isStunned = false;
        p2Updates.stunTimer = 0;
      }
    }

    if (!player1.isStunned) {
      this.handlePlayerInput(
        player1,
        1,
        p1Updates,
        player2,
        onUpdatePlayer1
      );
    }

    if (!player2.isStunned) {
      this.handlePlayerInput(
        player2,
        2,
        p2Updates,
        player1,
        onUpdatePlayer2
      );
    }

    this.physicsEngine.updateMecha({ ...player1, ...p1Updates } as MechaState);
    this.physicsEngine.updateMecha({ ...player2, ...p2Updates } as MechaState);

    if (this.animationTimer >= 1 / 12) {
      const currentFrame1 = player1.animationFrame + 1;
      const currentFrame2 = player2.animationFrame + 1;
      
      if (player1.animationType === 'idle' || player1.animationType === 'walk') {
        p1Updates.animationFrame = currentFrame1 % 4;
      }
      if (player2.animationType === 'idle' || player2.animationType === 'walk') {
        p2Updates.animationFrame = currentFrame2 % 4;
      }
      
      this.animationTimer = 0;
    }

    if (player1.attackCooldown > 0) {
      p1Updates.attackCooldown = player1.attackCooldown - deltaTime * 60;
    }
    if (player2.attackCooldown > 0) {
      p2Updates.attackCooldown = player2.attackCooldown - deltaTime * 60;
    }
    if (player1.specialCooldown > 0) {
      p1Updates.specialCooldown = player1.specialCooldown - deltaTime * 60;
    }
    if (player2.specialCooldown > 0) {
      p2Updates.specialCooldown = player2.specialCooldown - deltaTime * 60;
    }

    Object.keys(p1Updates).forEach((key) => {
      onUpdatePlayer1({ [key]: p1Updates[key as keyof MechaState] });
    });

    Object.keys(p2Updates).forEach((key) => {
      onUpdatePlayer2({ [key]: p2Updates[key as keyof MechaState] });
    });
  }

  private handlePlayerInput(
    mecha: MechaState,
    playerNum: 1 | 2,
    updates: Partial<MechaState>,
    opponent: MechaState,
    updateFn: (updates: Partial<MechaState>) => void
  ) {
    const controls = playerNum === 1
      ? { moveLeft: 'KeyA', moveRight: 'KeyD', jump: 'KeyW', attack: 'KeyJ', defend: 'KeyK', special: 'KeyL' }
      : { moveLeft: 'ArrowLeft', moveRight: 'ArrowRight', jump: 'ArrowUp', attack: 'Numpad1', defend: 'Numpad2', special: 'Numpad3' };

    const stats = MECHA_STATS[mecha.type];

    if (this.inputManager.isKeyPressed(controls.moveLeft)) {
      updates.velocityX = -stats.moveSpeed;
      updates.facingRight = false;
      if (mecha.isGrounded && !mecha.isAttacking) {
        updates.animationType = 'walk';
      }
    } else if (this.inputManager.isKeyPressed(controls.moveRight)) {
      updates.velocityX = stats.moveSpeed;
      updates.facingRight = true;
      if (mecha.isGrounded && !mecha.isAttacking) {
        updates.animationType = 'walk';
      }
    } else {
      updates.velocityX = 0;
      if (mecha.isGrounded && !mecha.isAttacking && !mecha.isDefending) {
        updates.animationType = 'idle';
      }
    }

    if (this.inputManager.isKeyJustPressed(controls.jump) && mecha.isGrounded) {
      updates.velocityY = stats.jumpForce;
      updates.isGrounded = false;
      updates.animationType = 'jump';
    }

    if (this.inputManager.isKeyJustPressed(controls.attack) && mecha.attackCooldown <= 0 && !mecha.isAttacking) {
      updates.isAttacking = true;
      updates.attackCooldown = 20;
      updates.animationType = 'attack';
      updates.animationFrame = 0;

      setTimeout(() => {
        const isColliding = this.combatSystem.checkAttackCollision(
          mecha,
          opponent,
          GAME_CONFIG.attackRange
        );

        if (isColliding) {
          const damage = this.combatSystem.calculateDamage(
            stats.attackDamage,
            opponent.isDefending
          );
          this.combatSystem.applyDamage(opponent, damage);
          this.physicsEngine.applyKnockback(opponent, mecha.facingRight ? 1 : -1, 8);
          updateFn({ isAttacking: false });
        }
      }, 200);
    }

    if (this.inputManager.isKeyJustPressed(controls.special) && this.combatSystem.canUseSpecial(mecha)) {
      this.combatSystem.useSpecialAttack(mecha);
      updates.isAttacking = true;
      updates.animationType = 'attack';
      updates.animationFrame = 0;

      const isColliding = this.combatSystem.checkAttackCollision(
        mecha,
        opponent,
        GAME_CONFIG.specialRange
      );

      if (isColliding) {
        const damage = this.combatSystem.calculateDamage(
          stats.specialDamage,
          opponent.isDefending
        );
        this.combatSystem.applyDamage(opponent, damage);
        this.combatSystem.applyStun(opponent, 60);
        this.physicsEngine.applyKnockback(opponent, mecha.facingRight ? 1 : -1, 15);
      }

      setTimeout(() => {
        updateFn({ isAttacking: false });
      }, 300);
    }

    updates.isDefending = this.inputManager.isKeyPressed(controls.defend);
    if (mecha.isDefending) {
      updates.animationType = 'defend';
    }

    if (!mecha.isGrounded) {
      updates.animationType = 'jump';
    }
  }
}
