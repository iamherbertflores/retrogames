export class SoundManager {
  constructor() {
    this.sounds = {
      playerShoot: this.createAudio(220, 0.1, 'square'),
      enemyShoot: this.createAudio(150, 0.1, 'sawtooth'),
      enemyMove: this.createAudio([440, 420, 400, 380], 0.05, 'square'),
      enemyDeath: this.createAudio(300, 0.2, 'square', 0.1, 0.3),
      playerHit: this.createAudio([100, 50], 0.3, 'sawtooth'),
      ufo: this.createAudio([440, 480], 0.2, 'square', 0.2, 0.2, true),
      ufoDeath: this.createAudio([600, 300, 150], 0.3, 'sawtooth'),
      levelUp: this.createAudio([440, 540, 640, 740], 0.2, 'square'),
      gameOver: this.createAudio([440, 420, 400, 380, 360, 340, 320, 300], 0.5, 'sawtooth')
    };
    
    this.backgroundSound = null;
    this.ufoSound = null;
  }
  
  createAudio(frequency, duration, type = 'square', attack = 0.01, decay = 0.1, loop = false) {
    return {
      frequency,
      duration,
      type,
      attack,
      decay,
      loop
    };
  }
  
  playSound(sound) {
    if (!window.AudioContext) {
      console.log('Web Audio API not supported');
      return;
    }
    
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      // Set oscillator type
      oscillator.type = sound.type;
      
      // Handle frequency sequence or single frequency
      if (Array.isArray(sound.frequency)) {
        const now = audioCtx.currentTime;
        sound.frequency.forEach((freq, index) => {
          const time = now + (index * (sound.duration / sound.frequency.length));
          oscillator.frequency.setValueAtTime(freq, time);
        });
      } else {
        oscillator.frequency.value = sound.frequency;
      }
      
      // Set envelope
      const now = audioCtx.currentTime;
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.5, now + sound.attack);
      gainNode.gain.linearRampToValueAtTime(0, now + sound.duration);
      
      // Start and stop
      oscillator.start(now);
      oscillator.stop(now + sound.duration + 0.1);
      
      // For looping sounds, return the nodes so we can stop them later
      if (sound.loop) {
        return { oscillator, gainNode, audioCtx };
      }
      
      // Clean up
      oscillator.onended = () => {
        oscillator.disconnect();
        gainNode.disconnect();
        audioCtx.close();
      };
    } catch (e) {
      console.error('Error playing sound:', e);
    }
    
    return null;
  }
  
  playBackgroundSound() {
    // Create a simple background rhythm
    const playBeat = () => {
      const beat1 = this.createAudio(150, 0.1, 'square');
      const beat2 = this.createAudio(100, 0.1, 'square');
      
      this.playSound(beat1);
      
      setTimeout(() => {
        this.playSound(beat2);
      }, 500);
    };
    
    // Play the beat every second
    playBeat();
    this.backgroundInterval = setInterval(playBeat, 1000);
  }
  
  stopBackgroundSound() {
    if (this.backgroundInterval) {
      clearInterval(this.backgroundInterval);
      this.backgroundInterval = null;
    }
  }
  
  playPlayerShootSound() {
    this.playSound(this.sounds.playerShoot);
  }
  
  playEnemyShootSound() {
    this.playSound(this.sounds.enemyShoot);
  }
  
  playEnemyMoveSound() {
    this.playSound(this.sounds.enemyMove);
  }
  
  playEnemyDeathSound() {
    this.playSound(this.sounds.enemyDeath);
  }
  
  playPlayerHitSound() {
    this.playSound(this.sounds.playerHit);
  }
  
  playUFOSound() {
    if (this.ufoSound) {
      this.stopUFOSound();
    }
    this.ufoSound = this.playSound(this.sounds.ufo);
  }
  
  stopUFOSound() {
    if (this.ufoSound) {
      this.ufoSound.oscillator.stop();
      this.ufoSound.oscillator.disconnect();
      this.ufoSound.gainNode.disconnect();
      this.ufoSound.audioCtx.close();
      this.ufoSound = null;
    }
  }
  
  playUFODeathSound() {
    this.stopUFOSound();
    this.playSound(this.sounds.ufoDeath);
  }
  
  playLevelUpSound() {
    this.playSound(this.sounds.levelUp);
  }
  
  playGameOverSound() {
    this.stopBackgroundSound();
    this.stopUFOSound();
    this.playSound(this.sounds.gameOver);
  }
}
