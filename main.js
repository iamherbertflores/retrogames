import './style.css';
import { Game } from './src/game.js';
import { SoundManager } from './src/sound.js';

// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const scoreElement = document.getElementById('score');
  const livesElement = document.getElementById('lives');
  const gameOverElement = document.getElementById('gameOver');
  const restartButton = document.getElementById('restartButton');
  
  // Set canvas size
  canvas.width = 600;
  canvas.height = 600;
  
  // Initialize sound manager
  const soundManager = new SoundManager();
  
  // Initialize game
  let game = new Game(canvas, scoreElement, livesElement, gameOverElement, soundManager);
  
  // Start the game
  game.start();
  
  // Restart button event listener
  restartButton.addEventListener('click', () => {
    gameOverElement.classList.add('hidden');
    game = new Game(canvas, scoreElement, livesElement, gameOverElement, soundManager);
    game.start();
  });
});
