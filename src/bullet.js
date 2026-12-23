export class Bullet {
  constructor(game, x, y, speed, color) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.width = 4;
    this.height = 15;
    this.speed = speed;
    this.color = color;
  }
  
  update(deltaTime) {
    this.y += this.speed;
  }
  
  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
