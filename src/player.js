import { Bullet } from './bullet.js';

export class Player {
  constructor(game) {
    this.game = game;
    this.width = 40;
    this.height = 30;
    this.x = game.width / 2 - this.width / 2;
    this.y = game.height - 70;
    this.speed = 5;
    this.color = '#00ff00';
    this.shootCooldown = 0;
    this.shootCooldownTime = 500; // 0.5 seconds
  }
  
  update(deltaTime) {
    // Update shoot cooldown
    if (this.shootCooldown > 0) {
      this.shootCooldown -= deltaTime;
    }
    
    // Move left
    if (this.game.keys['ArrowLeft'] || this.game.keys['KeyA']) {
      this.x = Math.max(0, this.x - this.speed);
    }
    
    // Move right
    if (this.game.keys['ArrowRight'] || this.game.keys['KeyD']) {
      this.x = Math.min(this.game.width - this.width, this.x + this.speed);
    }
  }
  
  shoot() {
    if (this.shootCooldown <= 0) {
      const bulletX = this.x + this.width / 2 - 2;
      const bulletY = this.y;
      this.game.playerBullets.push(new Bullet(this.game, bulletX, bulletY, -10, '#00ff00'));
      this.shootCooldown = this.shootCooldownTime;
      this.game.soundManager.playPlayerShootSound();
    }
  }
  
  checkCollision(bullet) {
    return (
      bullet.x < this.x + this.width &&
      bullet.x + bullet.width > this.x &&
      bullet.y < this.y + this.height &&
      bullet.y + bullet.height > this.y
    );
  }
  
  draw(ctx) {
    ctx.fillStyle = this.color;
    
    // Draw ship body
    ctx.fillRect(this.x, this.y + 10, this.width, this.height - 10);
    
    // Draw ship cannon
    ctx.fillRect(this.x + this.width / 2 - 5, this.y, 10, 10);
  }
}
