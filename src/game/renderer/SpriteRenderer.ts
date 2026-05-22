import { MechaState, AnimationType } from '../../types/game';

const PIXEL_SIZE = 4;

const COLORS = {
  blaze: {
    primary: '#FF4500',
    secondary: '#FFD700',
    dark: '#8B0000',
    light: '#FF6347'
  },
  frost: {
    primary: '#00CED1',
    secondary: '#FFFFFF',
    dark: '#006666',
    light: '#E0FFFF'
  }
};

export class SpriteRenderer {
  drawMecha(
    ctx: CanvasRenderingContext2D,
    mecha: MechaState,
    canvasWidth: number,
    canvasHeight: number
  ) {
    const colors = COLORS[mecha.type];
    const baseX = mecha.x - 32;
    const baseY = mecha.y - 64;

    ctx.save();
    
    if (!mecha.facingRight) {
      ctx.translate(canvasWidth, 0);
      ctx.scale(-1, 1);
    }

    const offsetX = mecha.facingRight ? 0 : canvasWidth - 64;

    this.drawBody(ctx, offsetX, baseY, colors, mecha.animationType, mecha.animationFrame);
    this.drawLegs(ctx, offsetX, baseY, colors, mecha.animationType, mecha.animationFrame, mecha.isGrounded);
    this.drawArms(ctx, offsetX, baseY, colors, mecha.animationType, mecha.animationFrame, mecha.isAttacking, mecha.isDefending);
    this.drawHead(ctx, offsetX, baseY, colors);

    ctx.restore();

    if (mecha.isStunned) {
      this.drawStunEffect(ctx, mecha.x, mecha.y - 80);
    }
  }

  private drawBody(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    colors: typeof COLORS.blaze,
    animType: AnimationType,
    frame: number
  ) {
    ctx.fillStyle = colors.primary;
    
    const bobOffset = animType === 'idle' ? Math.sin(frame * 0.5) * 2 : 0;
    
    ctx.fillRect(x + 20, y + 20 + bobOffset, 24, 28);
    
    ctx.fillStyle = colors.secondary;
    ctx.fillRect(x + 24, y + 24 + bobOffset, 16, 8);
    
    ctx.fillStyle = colors.dark;
    ctx.fillRect(x + 20, y + 20 + bobOffset, 24, 4);
    
    if (animType === 'attack') {
      ctx.fillStyle = colors.light;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(x + 22, y + 28 + bobOffset, 20, 12);
      ctx.globalAlpha = 1.0;
    }
  }

  private drawHead(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    colors: typeof COLORS.blaze
  ) {
    ctx.fillStyle = colors.dark;
    ctx.fillRect(x + 22, y + 4, 20, 16);
    
    ctx.fillStyle = colors.primary;
    ctx.fillRect(x + 24, y + 6, 16, 12);
    
    ctx.fillStyle = colors.secondary;
    ctx.fillRect(x + 28, y + 8, 4, 6);
    ctx.fillRect(x + 34, y + 8, 4, 6);
    
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 29, y + 10, 2, 3);
    ctx.fillRect(x + 35, y + 10, 2, 3);
  }

  private drawLegs(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    colors: typeof COLORS.blaze,
    animType: AnimationType,
    frame: number,
    isGrounded: boolean
  ) {
    ctx.fillStyle = colors.dark;
    
    let leftLegOffset = 0;
    let rightLegOffset = 0;
    
    if (animType === 'walk') {
      leftLegOffset = Math.sin(frame * 1.5) * 4;
      rightLegOffset = Math.sin((frame + 2) * 1.5) * 4;
    } else if (animType === 'jump' && !isGrounded) {
      leftLegOffset = -4;
      rightLegOffset = 4;
    }
    
    ctx.fillRect(x + 22, y + 48, 8, 16 + leftLegOffset);
    ctx.fillRect(x + 34, y + 48, 8, 16 + rightLegOffset);
    
    ctx.fillStyle = colors.primary;
    ctx.fillRect(x + 22, y + 48, 8, 4);
    ctx.fillRect(x + 34, y + 48, 8, 4);
    
    ctx.fillStyle = colors.secondary;
    ctx.fillRect(x + 22, y + 60 + leftLegOffset, 8, 4);
    ctx.fillRect(x + 34, y + 60 + rightLegOffset, 8, 4);
  }

  private drawArms(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    colors: typeof COLORS.blaze,
    animType: AnimationType,
    frame: number,
    isAttacking: boolean,
    isDefending: boolean
  ) {
    ctx.fillStyle = colors.primary;
    
    if (isDefending) {
      ctx.fillRect(x + 8, y + 20, 12, 20);
      ctx.fillRect(x + 44, y + 20, 12, 20);
      
      ctx.fillStyle = colors.secondary;
      ctx.fillRect(x + 4, y + 24, 20, 12);
      ctx.fillRect(x + 40, y + 24, 20, 12);
    } else if (isAttacking) {
      const attackFrame = frame % 3;
      const extendX = attackFrame === 1 ? 16 : attackFrame === 2 ? 20 : 12;
      
      ctx.fillRect(x + 8, y + 24, 12, 16);
      ctx.fillRect(x + 44, y + 24, extendX, 12);
      
      ctx.fillStyle = colors.secondary;
      ctx.fillRect(x + 44 + extendX - 4, y + 24, 8, 12);
      
      if (animType === 'attack' && frame > 0) {
        ctx.fillStyle = colors.light;
        ctx.globalAlpha = 0.6;
        for (let i = 0; i < 5; i++) {
          ctx.fillRect(
            x + 44 + extendX + 4 + i * 4,
            y + 20 + i * 2,
            4,
            8
          );
        }
        ctx.globalAlpha = 1.0;
      }
    } else {
      const armSwing = animType === 'walk' ? Math.sin(frame * 1.5) * 2 : 0;
      
      ctx.fillRect(x + 8, y + 24 + armSwing, 12, 16);
      ctx.fillRect(x + 44, y + 24 - armSwing, 12, 16);
      
      ctx.fillStyle = colors.secondary;
      ctx.fillRect(x + 8, y + 36 + armSwing, 12, 4);
      ctx.fillRect(x + 44, y + 36 - armSwing, 12, 4);
    }
  }

  private drawStunEffect(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.fillStyle = '#FFFF00';
    const time = Date.now() / 200;
    
    for (let i = 0; i < 3; i++) {
      const offsetX = Math.cos(time + i * 2) * 12;
      const offsetY = Math.sin(time + i * 2) * 8;
      ctx.fillText('*', x + offsetX, y + i * 8);
    }
  }

  drawHealthBar(
    ctx: CanvasRenderingContext2D,
    health: number,
    maxHealth: number,
    x: number,
    y: number,
    width: number,
    color: string
  ) {
    const healthPercent = health / maxHealth;
    const actualWidth = width * healthPercent;
    
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, width, 12);
    
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, actualWidth - 2, 10);
    
    ctx.fillStyle = '#000';
    ctx.fillRect(x + actualWidth - 2, y + 1, 3, 10);
    
    ctx.fillStyle = '#FFF';
    ctx.fillRect(x + 2, y + 2, 2, 2);
    ctx.fillRect(x + 2, y + 8, 2, 2);
  }

  drawEnergyBar(
    ctx: CanvasRenderingContext2D,
    energy: number,
    maxEnergy: number,
    x: number,
    y: number,
    width: number
  ) {
    const energyPercent = energy / maxEnergy;
    const actualWidth = width * energyPercent;
    
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, width, 8);
    
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(x + 1, y + 1, actualWidth - 2, 6);
    
    ctx.fillStyle = '#FFF';
    for (let i = 0; i < actualWidth / 8; i++) {
      ctx.fillRect(x + 2 + i * 8, y + 2, 2, 2);
    }
  }
}
