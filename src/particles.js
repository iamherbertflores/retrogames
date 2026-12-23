export class Particle {
  constructor(x, y, color, speed, angle, size, life) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = speed;
    this.angle = angle;
    this.size = size;
    this.life = life;
    this.maxLife = life;
  }
  
  update(deltaTime) {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.life -= deltaTime;
    this.size = Math.max(0, this.size * (this.life / this.maxLife));
  }
  
  draw(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.fillStyle = this.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
    ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }
  
  createExplosion(x, y, color) {
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2 + 1;
      const size = Math.random() * 4 + 2;
      const life = Math.random() * 500 + 500;
      
      this.particles.push(new Particle(x, y, color, speed, angle, size, life));
    }
  }
  
  update(deltaTime) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(deltaTime);
      
      if (this.particles[i].life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }
  
  draw(ctx) {
    this.particles.forEach(particle => {
      particle.draw(ctx);
    });
  }
}
