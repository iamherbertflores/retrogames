export class UFO {
  constructor(game, x, y, direction) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.width = 50;
    this.height = 20;
    this.speed = 2;
    this.direction = direction; // 1 for right, -1 for left
    this.color = '#ff0000';
  }
  
  update(deltaTime) {
    this.x += this.speed * this.direction;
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
    
    // Draw UFO body
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      this.y + this.height / 2,
      this.width / 2,
      this.height / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    
    // Draw UFO cockpit
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      this.y + this.height / 2,
      this.width / 4,
      this.height / 4,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
