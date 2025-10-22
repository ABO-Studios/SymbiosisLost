import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export class InfectionSystem {
  private scene: MainScene;
  private infectionOverlay: Phaser.GameObjects.Graphics;
  private infectionParticles: Phaser.GameObjects.Group;
  private pulseEffect: Phaser.GameObjects.Graphics;
  private glitchTimer: number = 0;

  constructor(scene: MainScene) {
    this.scene = scene;
    
    // Create infection overlay
    this.infectionOverlay = scene.add.graphics();
    this.infectionOverlay.setDepth(100);
    
    // Create particle system for infection
    this.infectionParticles = scene.add.group();
    
    // Create pulse effect
    this.pulseEffect = scene.add.graphics();
    this.pulseEffect.setDepth(50);
  }

  update() {
    const infectionLevel = this.scene.getInfectionLevel();
    
    // Update overlay intensity based on infection level
    this.updateOverlay(infectionLevel);
    
    // Add glitch effects at higher infection levels
    if (infectionLevel > 50) {
      this.updateGlitchEffects(infectionLevel);
    }
    
    // Update pulse effects
    this.updatePulseEffects();
  }

  private updateOverlay(infectionLevel: number) {
    this.infectionOverlay.clear();
    
    if (infectionLevel > 0) {
      const alpha = Math.min(infectionLevel / 100, 0.8);
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        { r: 0, g: 0, b: 0, a: 255 },
        { r: 153, g: 0, b: 153, a: 255 },
        100,
        infectionLevel
      );
      
      this.infectionOverlay.fillStyle(
        Phaser.Display.Color.GetColor(color.r, color.g, color.b),
        alpha * 0.3
      );
      this.infectionOverlay.fillRect(0, 0, 2000, 600);
      
      // Add infection veins
      this.drawInfectionVeins(infectionLevel);
    }
  }

  private drawInfectionVeins(infectionLevel: number) {
    const numVeins = Math.floor(infectionLevel / 20);
    
    for (let i = 0; i < numVeins; i++) {
      const startX = Phaser.Math.Between(0, 2000);
      const startY = Phaser.Math.Between(0, 600);
      const endX = startX + Phaser.Math.Between(-200, 200);
      const endY = startY + Phaser.Math.Between(-100, 100);
      
      this.infectionOverlay.lineStyle(2, 0x990099, 0.6);
      this.infectionOverlay.beginPath();
      this.infectionOverlay.moveTo(startX, startY);
      
      // Create organic, branching lines
      for (let t = 0; t <= 1; t += 0.1) {
        const x = Phaser.Math.Interpolation.Linear([startX, endX], t);
        const y = Phaser.Math.Interpolation.Linear([startY, endY], t);
        const noise = Math.sin(t * Math.PI * 4) * 10;
        this.infectionOverlay.lineTo(x + noise, y + noise);
      }
      
      this.infectionOverlay.strokePath();
    }
  }

  private updateGlitchEffects(infectionLevel: number) {
    this.glitchTimer += this.scene.game.loop.delta;
    
    if (this.glitchTimer > 100) { // Glitch every 100ms
      this.glitchTimer = 0;
      
      // Random screen distortion
      if (Math.random() < (infectionLevel - 50) / 100) {
        const camera = this.scene.cameras.main;
        camera.shake(50, 0.01);
        
        // Color distortion
        camera.setTint(
          Math.random() > 0.5 ? 0xff00ff : 0xffffff
        );
        
        this.scene.time.delayedCall(50, () => {
          camera.setTint(0xffffff);
        });
      }
    }
  }

  private updatePulseEffects() {
    this.pulseEffect.clear();
    
    const time = this.scene.time.now;
    const pulse = Math.sin(time * 0.005) * 0.5 + 0.5;
    
    // Draw pulsing infection nodes at high infection levels
    if (this.scene.getInfectionLevel() > 75) {
      for (let i = 0; i < 5; i++) {
        const x = (i + 1) * 350;
        const y = 300 + Math.sin(time * 0.003 + i) * 50;
        const radius = 20 + pulse * 10;
        
        this.pulseEffect.fillStyle(0x990099, 0.4 + pulse * 0.3);
        this.pulseEffect.fillCircle(x, y, radius);
        
        // Add connecting lines
        if (i > 0) {
          this.pulseEffect.lineStyle(4, 0x990099, 0.6);
          this.pulseEffect.lineBetween(x - 350, 300 + Math.sin(time * 0.003 + i - 1) * 50, x, y);
        }
      }
    }
  }

  spreadInfection(centerX: number, centerY: number, radius: number) {
    // Create spreading infection effect
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const distance = Phaser.Math.Between(10, radius);
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      
      const particle = this.scene.add.circle(x, y, 3, 0x990099);
      particle.setAlpha(0.8);
      this.infectionParticles.add(particle);
      
      // Animate particle
      this.scene.tweens.add({
        targets: particle,
        scale: { from: 0.5, to: 2 },
        alpha: { from: 0.8, to: 0 },
        duration: 2000,
        ease: 'Power2',
        onComplete: () => {
          this.infectionParticles.remove(particle);
          particle.destroy();
        }
      });
    }
    
    // Screen flash
    const flash = this.scene.add.rectangle(1000, 300, 2000, 600, 0x990099);
    flash.setAlpha(0.5);
    flash.setDepth(200);
    
    this.scene.tweens.add({
      targets: flash,
      alpha: { from: 0.5, to: 0 },
      duration: 300,
      onComplete: () => flash.destroy()
    });
  }

  globalInfection() {
    // Final infection spread across entire screen
    const numWaves = 10;
    
    for (let wave = 0; wave < numWaves; wave++) {
      this.scene.time.delayedCall(wave * 200, () => {
        for (let i = 0; i < 50; i++) {
          const x = Phaser.Math.Between(0, 2000);
          const y = Phaser.Math.Between(0, 600);
          
          const particle = this.scene.add.circle(x, y, Phaser.Math.Between(2, 8), 0x990099);
          particle.setAlpha(0.9);
          
          this.scene.tweens.add({
            targets: particle,
            scale: { from: 0.1, to: 3 },
            alpha: { from: 0.9, to: 0 },
            duration: 3000,
            ease: 'Power2',
            onComplete: () => particle.destroy()
          });
        }
      });
    }
    
    // Final screen corruption
    this.scene.time.delayedCall(2000, () => {
      const corruption = this.scene.add.graphics();
      corruption.setDepth(300);
      
      // Fill with infection color
      corruption.fillStyle(0x990099, 0.8);
      corruption.fillRect(0, 0, 2000, 600);
      
      // Add corruption pattern
      for (let i = 0; i < 100; i++) {
        const x = Phaser.Math.Between(0, 2000);
        const y = Phaser.Math.Between(0, 600);
        const size = Phaser.Math.Between(10, 50);
        
        corruption.fillStyle(0x660066, 0.6);
        corruption.fillRect(x, y, size, size);
      }
    });
  }
}
