import { Bullet } from './bullet.js';

export class Enemy {
  constructor(grid, row, col, type) {
    this.grid = grid;
    this.game = grid.game;
    this.row = row;
    this.col = col;
    this.type = type;
    this.width = 30;
    this.height = 30;
    this.x = col * (this.width + 10);
    this.y = row * (this.height + 10) + 50;
    this.alive = true;
    
    // Different enemy types have different colors and points
    switch (type) {
      case 0: // Top row
        this.color = '#ff0000';
        this.points = 30;
        break;
      case 1: // Middle rows
        this.color = '#ff00ff';
        this.points = 20;
        break;
      default: // Bottom rows
        this.color = '#00ffff';
        this.points = 10;
    }
    
    // Animation state
    this.animationFrame = 0;
    this.animationTimer = 0;
  }
  
  update(deltaTime) {
    // Animation
    this.animationTimer += deltaTime;
    if (this.animationTimer > 500) {
      this.animationTimer = 0;
      this.animationFrame = this.animationFrame === 0 ? 1 : 0;
    }
  }
  
  move(dx, dy) {
    this.x += dx;
    this.y += dy;
  }
  
  checkCollision(bullet) {
    if (!this.alive) return false;
    
    return (
      bullet.x < this.x + this.width &&
      bullet.x + bullet.width > this.x &&
      bullet.y < this.y + this.height &&
      bullet.y + bullet.height > this.y
    );
  }
  
  draw(ctx) {
    if (!this.alive) return;
    
    ctx.fillStyle = this.color;
    
    // Draw different shapes based on enemy type and animation frame
    if (this.type === 0) { // Top row - UFO-like
      if (this.animationFrame === 0) {
        // Frame 1
        ctx.fillRect(this.x + 5, this.y, this.width - 10, 5);
        ctx.fillRect(this.x, this.y + 5, this.width, 15);
        ctx.fillRect(this.x + 5, this.y + 20, 5, 5);
        ctx.fillRect(this.x + this.width - 10, this.y + 20, 5, 5);
      } else {
        // Frame 2
        ctx.fillRect(this.x + 5, this.y, this.width - 10, 5);
        ctx.fillRect(this.x, this.y + 5, this.width, 15);
        ctx.fillRect(this.x, this.y + 20, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y + 20, 5, 5);
      }
    } else if (this.type === 1) { // Middle rows - Crab-like
      if (this.animationFrame === 0) {
        // Frame 1
        ctx.fillRect(this.x, this.y, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y, 5, 5);
        ctx.fillRect(this.x + 5, this.y + 5, this.width - 10, 15);
        ctx.fillRect(this.x, this.y + 10, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y + 10, 5, 5);
      } else {
        // Frame 2
        ctx.fillRect(this.x, this.y + 5, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y + 5, 5, 5);
        ctx.fillRect(this.x + 5, this.y + 5, this.width - 10, 15);
        ctx.fillRect(this.x, this.y, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y, 5, 5);
      }
    } else { // Bottom rows - Squid-like
      if (this.animationFrame === 0) {
        // Frame 1
        ctx.fillRect(this.x + 10, this.y, 10, 5);
        ctx.fillRect(this.x + 5, this.y + 5, 20, 15);
        ctx.fillRect(this.x, this.y + 10, 5, 5);
        ctx.fillRect(this.x + this.width - 5, this.y + 10, 5, 5);
      } else {
        // Frame 2
        ctx.fillRect(this.x + 10, this.y, 10, 5);
        ctx.fillRect(this.x + 5, this.y + 5, 20, 15);
        ctx.fillRect(this.x + 5, this.y + 20, 5, 5);
        ctx.fillRect(this.x + this.width - 10, this.y + 20, 5, 5);
      }
    }
  }
}

export class EnemyGrid {
  constructor(game) {
    this.game = game;
    this.rows = 5;
    this.cols = 11;
    this.enemies = [];
    this.direction = 1; // 1 for right, -1 for left
    this.moveDown = false;
    this.speedIncrease = 0.2; // Speed increases as enemies are destroyed
    
    this.createEnemies();
  }
  
  createEnemies() {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        let type;
        if (row === 0) {
          type = 0; // Top row
        } else if (row <= 2) {
          type = 1; // Middle rows
        } else {
          type = 2; // Bottom rows
        }
        
        this.enemies.push(new Enemy(this, row, col, type));
      }
    }
  }
  
  update(deltaTime) {
    this.enemies.forEach(enemy => {
      if (enemy.alive) {
        enemy.update(deltaTime);
      }
    });
  }
  
  move() {
    const aliveEnemies = this.enemies.filter(enemy => enemy.alive);
    if (aliveEnemies.length === 0) return;
    
    // Find the leftmost and rightmost enemies
    let leftmost = this.game.width;
    let rightmost = 0;
    
    aliveEnemies.forEach(enemy => {
      leftmost = Math.min(leftmost, enemy.x);
      rightmost = Math.max(rightmost, enemy.x + enemy.width);
    });
    
    // Check if we need to change direction
    if (rightmost >= this.game.width - 10 && this.direction > 0) {
      this.direction = -1;
      this.moveDown = true;
    } else if (leftmost <= 10 && this.direction < 0) {
      this.direction = 1;
      this.moveDown = true;
    }
    
    // Move all enemies
    const moveX = this.direction * 10;
    const moveY = this.moveDown ? 20 : 0;
    
    this.enemies.forEach(enemy => {
      if (enemy.alive) {
        enemy.move(moveX, moveY);
      }
    });
    
    this.moveDown = false;
    
    // Increase speed as enemies are destroyed
    const remainingEnemies = aliveEnemies.length;
    const totalEnemies = this.rows * this.cols;
    const percentageDestroyed = 1 - (remainingEnemies / totalEnemies);
    
    // Adjust the enemy move interval based on how many are left
    this.game.enemyMoveInterval = Math.max(
      200, // Minimum interval (fastest)
      this.game.enemyMoveInterval * (1 - percentageDestroyed * this.speedIncrease)
    );
  }
  
  shoot() {
    const aliveEnemies = this.enemies.filter(enemy => enemy.alive);
    if (aliveEnemies.length === 0) return;
    
    // Find the bottom-most enemy in each column
    const bottomEnemies = [];
    for (let col = 0; col < this.cols; col++) {
      const colEnemies = aliveEnemies.filter(enemy => enemy.col === col);
      if (colEnemies.length > 0) {
        // Sort by row (highest row number = bottom-most)
        colEnemies.sort((a, b) => b.row - a.row);
        bottomEnemies.push(colEnemies[0]);
      }
    }
    
    if (bottomEnemies.length === 0) return;
    
    // Randomly select one of the bottom enemies to shoot
    const shootingEnemy = bottomEnemies[Math.floor(Math.random() * bottomEnemies.length)];
    
    // Create a bullet
    const bulletX = shootingEnemy.x + shootingEnemy.width / 2 - 2;
    const bulletY = shootingEnemy.y + shootingEnemy.height;
    this.game.enemyBullets.push(new Bullet(this.game, bulletX, bulletY, 5, '#ffffff'));
    
    // Play sound
    this.game.soundManager.playEnemyShootSound();
  }
  
  checkCollision(bullet) {
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (enemy.alive && enemy.checkCollision(bullet)) {
        enemy.alive = false;
        return enemy;
      }
    }
    return null;
  }
  
  isEmpty() {
    return this.enemies.every(enemy => !enemy.alive);
  }
  
  reachedBottom() {
    return this.enemies.some(enemy => enemy.alive && enemy.y + enemy.height >= this.game.height - 100);
  }
  
  draw(ctx) {
    this.enemies.forEach(enemy => {
      if (enemy.alive) {
        enemy.draw(ctx);
      }
    });
  }
}
