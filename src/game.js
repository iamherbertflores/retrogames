import { Player } from './player.js';
import { EnemyGrid } from './enemies.js';
import { Bullet } from './bullet.js';
import { Barrier } from './barrier.js';
import { UFO } from './ufo.js';
import { ParticleSystem } from './particles.js';

export class Game {
  constructor(canvas, scoreElement, livesElement, gameOverElement, soundManager) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scoreElement = scoreElement;
    this.livesElement = livesElement;
    this.gameOverElement = gameOverElement;
    this.soundManager = soundManager;
    
    this.width = canvas.width;
    this.height = canvas.height;
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.gameOver = false;
    this.paused = false;
    
    // Game objects
    this.player = new Player(this);
    this.enemyGrid = new EnemyGrid(this);
    this.playerBullets = [];
    this.enemyBullets = [];
    this.barriers = [];
    this.ufo = null;
    this.particles = new ParticleSystem();
    
    // Timing variables
    this.lastTime = 0;
    this.enemyMoveTimer = 0;
    this.enemyMoveInterval = 1000; // Start slow
    this.enemyShootTimer = 0;
    this.enemyShootInterval = 1500;
    this.ufoTimer = 0;
    this.ufoInterval = 15000; // 15 seconds
    
    // Create barriers
    this.createBarriers();
    
    // Input handling
    this.keys = {};
    this.setupInputHandlers();
    
    // Background stars
    this.stars = this.createStars();
  }
  
  createBarriers() {
    const barrierCount = 4;
    const barrierWidth = 60;
    const spacing = (this.width - (barrierCount * barrierWidth)) / (barrierCount + 1);
    const y = this.height - 150;
    
    for (let i = 0; i < barrierCount; i++) {
      const x = spacing + i * (barrierWidth + spacing);
      this.barriers.push(new Barrier(this, x, y, barrierWidth, 40));
    }
  }
  
  createStars() {
    const stars = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.1
      });
    }
    return stars;
  }
  
  setupInputHandlers() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      
      // Space to shoot
      if (e.code === 'Space' && !this.keys.spacePressed && !this.gameOver) {
        this.keys.spacePressed = true;
        this.player.shoot();
      }
      
      // P to pause
      if (e.code === 'KeyP') {
        this.paused = !this.paused;
      }
    });
    
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'Space') {
        this.keys.spacePressed = false;
      }
    });
  }
  
  start() {
    this.gameOver = false;
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.updateScore();
    this.updateLives();
    this.enemyMoveInterval = 1000;
    this.lastTime = performance.now();
    this.gameLoop();
    
    // Play background sound
    this.soundManager.playBackgroundSound();
  }
  
  gameLoop(timestamp = 0) {
    if (this.gameOver) return;
    
    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;
    
    if (!this.paused) {
      this.update(deltaTime);
    }
    
    this.render();
    
    requestAnimationFrame((time) => this.gameLoop(time));
  }
  
  update(deltaTime) {
    // Update stars
    this.updateStars(deltaTime);
    
    // Update player
    this.player.update(deltaTime);
    
    // Update enemy grid
    this.enemyMoveTimer += deltaTime;
    if (this.enemyMoveTimer > this.enemyMoveInterval) {
      this.enemyMoveTimer = 0;
      this.enemyGrid.move();
      this.soundManager.playEnemyMoveSound();
    }
    
    // Enemy shooting
    this.enemyShootTimer += deltaTime;
    if (this.enemyShootTimer > this.enemyShootInterval) {
      this.enemyShootTimer = 0;
      this.enemyGrid.shoot();
    }
    
    // Update UFO
    this.ufoTimer += deltaTime;
    if (this.ufoTimer > this.ufoInterval) {
      this.ufoTimer = 0;
      this.spawnUFO();
    }
    
    if (this.ufo) {
      this.ufo.update(deltaTime);
      if (this.ufo.x < -this.ufo.width || this.ufo.x > this.width) {
        this.ufo = null;
      }
    }
    
    // Update bullets
    this.updateBullets(deltaTime);
    
    // Update particles
    this.particles.update(deltaTime);
    
    // Check if all enemies are defeated
    if (this.enemyGrid.isEmpty()) {
      this.levelUp();
    }
    
    // Check if enemies reached the bottom
    if (this.enemyGrid.reachedBottom()) {
      this.gameOver = true;
      this.gameOverElement.classList.remove('hidden');
      this.soundManager.playGameOverSound();
    }
  }
  
  updateStars(deltaTime) {
    this.stars.forEach(star => {
      star.y += star.speed;
      if (star.y > this.height) {
        star.y = 0;
        star.x = Math.random() * this.width;
      }
    });
  }
  
  updateBullets(deltaTime) {
    // Update player bullets
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const bullet = this.playerBullets[i];
      bullet.update(deltaTime);
      
      // Check collision with enemies
      const hitEnemy = this.enemyGrid.checkCollision(bullet);
      if (hitEnemy) {
        this.score += hitEnemy.points;
        this.updateScore();
        this.particles.createExplosion(hitEnemy.x + hitEnemy.width / 2, hitEnemy.y + hitEnemy.height / 2, '#00ff00');
        this.soundManager.playEnemyDeathSound();
        this.playerBullets.splice(i, 1);
        continue;
      }
      
      // Check collision with UFO
      if (this.ufo && this.ufo.checkCollision(bullet)) {
        this.score += 100;
        this.updateScore();
        this.particles.createExplosion(this.ufo.x + this.ufo.width / 2, this.ufo.y + this.ufo.height / 2, '#ff0000');
        this.soundManager.playUFODeathSound();
        this.ufo = null;
        this.playerBullets.splice(i, 1);
        continue;
      }
      
      // Check collision with barriers
      let barrierHit = false;
      for (const barrier of this.barriers) {
        if (barrier.checkCollision(bullet)) {
          barrierHit = true;
          this.playerBullets.splice(i, 1);
          break;
        }
      }
      if (barrierHit) continue;
      
      // Remove if out of bounds
      if (bullet.y < 0) {
        this.playerBullets.splice(i, 1);
      }
    }
    
    // Update enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const bullet = this.enemyBullets[i];
      bullet.update(deltaTime);
      
      // Check collision with player
      if (this.player.checkCollision(bullet)) {
        this.lives--;
        this.updateLives();
        this.particles.createExplosion(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#00ff00');
        this.soundManager.playPlayerHitSound();
        this.enemyBullets.splice(i, 1);
        
        if (this.lives <= 0) {
          this.gameOver = true;
          this.gameOverElement.classList.remove('hidden');
          this.soundManager.playGameOverSound();
        }
        
        continue;
      }
      
      // Check collision with barriers
      let barrierHit = false;
      for (const barrier of this.barriers) {
        if (barrier.checkCollision(bullet)) {
          barrierHit = true;
          this.enemyBullets.splice(i, 1);
          break;
        }
      }
      if (barrierHit) continue;
      
      // Remove if out of bounds
      if (bullet.y > this.height) {
        this.enemyBullets.splice(i, 1);
      }
    }
  }
  
  spawnUFO() {
    const direction = Math.random() > 0.5 ? 1 : -1;
    const x = direction > 0 ? -50 : this.width;
    this.ufo = new UFO(this, x, 50, direction);
    this.soundManager.playUFOSound();
  }
  
  levelUp() {
    this.level++;
    this.enemyGrid = new EnemyGrid(this);
    this.enemyMoveInterval = Math.max(200, 1000 - (this.level - 1) * 100);
    this.enemyShootInterval = Math.max(500, 1500 - (this.level - 1) * 100);
    this.soundManager.playLevelUpSound();
  }
  
  render() {
    // Clear canvas
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    // Draw stars
    this.ctx.fillStyle = '#fff';
    this.stars.forEach(star => {
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    });
    
    // Draw barriers
    this.barriers.forEach(barrier => barrier.draw(this.ctx));
    
    // Draw player
    this.player.draw(this.ctx);
    
    // Draw enemy grid
    this.enemyGrid.draw(this.ctx);
    
    // Draw UFO
    if (this.ufo) {
      this.ufo.draw(this.ctx);
    }
    
    // Draw bullets
    this.playerBullets.forEach(bullet => bullet.draw(this.ctx));
    this.enemyBullets.forEach(bullet => bullet.draw(this.ctx));
    
    // Draw particles
    this.particles.draw(this.ctx);
    
    // Draw level
    this.ctx.fillStyle = '#00ff00';
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`LEVEL ${this.level}`, this.width / 2, 30);
  }
  
  updateScore() {
    this.scoreElement.textContent = `SCORE: ${this.score}`;
  }
  
  updateLives() {
    this.livesElement.textContent = `LIVES: ${this.lives}`;
  }
}
