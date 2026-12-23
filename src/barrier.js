export class Barrier {
  constructor(game, x, y, width, height) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = '#00ff00';
    
    // Create barrier blocks (4x4 pixel blocks)
    this.blockSize = 4;
    this.blocks = [];
    
    // Create a barrier shape (like an inverted U)
    for (let row = 0; row < height / this.blockSize; row++) {
      for (let col = 0; col < width / this.blockSize; col++) {
        // Skip the bottom center to create a U shape
        if (row >= height / this.blockSize * 0.6 && 
            col >= width / this.blockSize * 0.3 && 
            col < width / this.blockSize * 0.7) {
          continue;
        }
        
        this.blocks.push({
          x: x + col * this.blockSize,
          y: y + row * this.blockSize,
          width: this.blockSize,
          height: this.blockSize,
          health: 3 // Each block can take 3 hits
        });
      }
    }
  }
  
  checkCollision(bullet) {
    for (let i = this.blocks.length - 1; i >= 0; i--) {
      const block = this.blocks[i];
      
      if (
        bullet.x < block.x + block.width &&
        bullet.x + bullet.width > block.x &&
        bullet.y < block.y + block.height &&
        bullet.y + bullet.height > block.y
      ) {
        // Block hit, reduce health
        block.health--;
        
        // Remove block if health is depleted
        if (block.health <= 0) {
          this.blocks.splice(i, 1);
        }
        
        return true;
      }
    }
    
    return false;
  }
  
  draw(ctx) {
    ctx.fillStyle = this.color;
    
    this.blocks.forEach(block => {
      // Adjust color based on health
      const alpha = block.health / 3;
      ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`;
      ctx.fillRect(block.x, block.y, block.width, block.height);
    });
  }
}
