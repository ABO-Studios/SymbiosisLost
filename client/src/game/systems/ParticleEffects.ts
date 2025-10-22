import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export class ParticleEffects {
  private scene: MainScene;
  private tendrilGroups: Phaser.GameObjects.Group[] = [];
  private decayParticles: Phaser.GameObjects.Group;
  private growthNodes: Map<string, Phaser.GameObjects.Graphics> = new Map();

  constructor(scene: MainScene) {
    this.scene = scene;
    this.decayParticles = scene.add.group();
  }

  // Create infection tendrils from a point
  createInfectionTendrils(x: number, y: number, intensity: number = 1) {
    const tendrilGroup = this.scene.add.group();
    const numTendrils = Math.floor(8 * intensity);

    for (let i = 0; i < numTendrils; i++) {
      const angle = (i / numTendrils) * Math.PI * 2 + Math.random() * 0.5;
      const length = 100 + Math.random() * 100 * intensity;
      
      this.createSingleTendril(x, y, angle, length, tendrilGroup);
    }

    this.tendrilGroups.push(tendrilGroup);
    
    // Auto-cleanup after animation
    this.scene.time.delayedCall(5000, () => {
      tendrilGroup.clear(true, true);
      const index = this.tendrilGroups.indexOf(tendrilGroup);
      if (index > -1) {
        this.tendrilGroups.splice(index, 1);
      }
    });
  }

  private createSingleTendril(startX: number, startY: number, angle: number, length: number, group: Phaser.GameObjects.Group) {
    const segments = 15;
    const points: Phaser.Math.Vector2[] = [];
    
    // Generate organic tendril path
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const distance = length * t;
      
      // Add noise for organic movement
      const noise = Math.sin(t * Math.PI * 3) * 20 + Math.random() * 10;
      const noiseAngle = angle + noise * 0.05;
      
      const x = startX + Math.cos(noiseAngle) * distance;
      const y = startY + Math.sin(noiseAngle) * distance + Math.sin(t * Math.PI * 2) * 15;
      
      points.push(new Phaser.Math.Vector2(x, y));
    }

    // Draw tendril with particles
    for (let i = 0; i < points.length - 1; i++) {
      const progress = i / (points.length - 1);
      const alpha = 1 - progress;
      const size = (1 - progress) * 4 + 1;
      
      const particle = this.scene.add.circle(
        points[i].x, 
        points[i].y, 
        size, 
        0x990099, 
        alpha * 0.8
      );
      
      particle.setDepth(75);
      group.add(particle);

      // Animate particle appearance
      particle.setScale(0);
      this.scene.tweens.add({
        targets: particle,
        scale: 1,
        delay: i * 50,
        duration: 300,
        ease: 'Power2'
      });

      // Pulsing effect
      this.scene.tweens.add({
        targets: particle,
        alpha: alpha * 0.4,
        scale: size * 1.5,
        duration: 1000,
        delay: i * 50 + 300,
        yoyo: true,
        repeat: 2
      });

      // Fade out
      this.scene.tweens.add({
        targets: particle,
        alpha: 0,
        scale: 0,
        delay: i * 50 + 3000,
        duration: 1000
      });
    }
  }

  // Create decay particles in an area
  createDecayParticles(x: number, y: number, radius: number, count: number = 20) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * radius;
      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance;

      const particle = this.scene.add.circle(
        px,
        py,
        Phaser.Math.Between(1, 3),
        Phaser.Math.RND.pick([0x666666, 0x444444, 0x990099]),
        0.6
      );
      
      particle.setDepth(60);
      this.decayParticles.add(particle);

      // Floating animation
      this.scene.tweens.add({
        targets: particle,
        y: py - Phaser.Math.Between(20, 60),
        x: px + Phaser.Math.Between(-20, 20),
        alpha: 0,
        duration: Phaser.Math.Between(2000, 4000),
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.decayParticles.remove(particle);
          particle.destroy();
        }
      });

      // Slight rotation/flicker
      this.scene.tweens.add({
        targets: particle,
        scaleX: 0.5,
        duration: Phaser.Math.Between(500, 1000),
        yoyo: true,
        repeat: -1
      });
    }
  }

  // Create organic growth on surfaces
  createOrganicGrowth(x: number, y: number, size: number, key: string) {
    if (this.growthNodes.has(key)) {
      // Already growing at this location
      return;
    }

    const growth = this.scene.add.graphics();
    growth.setPosition(x, y);
    growth.setDepth(55);
    this.growthNodes.set(key, growth);

    // Animate growth over time
    let currentSize = 0;
    const growthInterval = this.scene.time.addEvent({
      delay: 100,
      callback: () => {
        currentSize = Math.min(currentSize + size * 0.1, size);
        this.drawOrganicBlob(growth, currentSize);
        
        if (currentSize >= size) {
          growthInterval.destroy();
        }
      },
      loop: true
    });
  }

  private drawOrganicBlob(graphics: Phaser.GameObjects.Graphics, size: number) {
    graphics.clear();
    
    const time = this.scene.time.now;
    const points: number[] = [];
    const numPoints = 8;
    
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const noise = Math.sin(time * 0.002 + angle * 2) * size * 0.2;
      const radius = size + noise;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      points.push(x, y);
    }
    
    // Draw pulsing organic mass
    const pulse = Math.sin(time * 0.003) * 0.2 + 0.8;
    graphics.fillStyle(0x660066, 0.4 * pulse);
    graphics.fillPoints(points, true);
    
    graphics.lineStyle(2, 0x990099, 0.6 * pulse);
    graphics.strokePoints(points, true);
  }

  // Pulsing infection effect
  createInfectionPulse(x: number, y: number) {
    const numRings = 3;
    
    for (let i = 0; i < numRings; i++) {
      const ring = this.scene.add.circle(x, y, 10, 0x990099, 0);
      ring.setStrokeStyle(3, 0xff00ff, 0.8);
      ring.setDepth(80);

      this.scene.tweens.add({
        targets: ring,
        radius: 100 + i * 30,
        alpha: 0,
        delay: i * 200,
        duration: 1500,
        ease: 'Power2',
        onComplete: () => ring.destroy()
      });
    }
  }

  // Corruption spread effect
  createCorruptionSpread(x: number, y: number, targetX: number, targetY: number) {
    const numParticles = 15;
    
    for (let i = 0; i < numParticles; i++) {
      const particle = this.scene.add.circle(x, y, 2, 0x990099, 0.8);
      particle.setDepth(70);

      const angle = Math.atan2(targetY - y, targetX - x) + (Math.random() - 0.5) * 0.5;
      const distance = Phaser.Math.Distance.Between(x, y, targetX, targetY);
      const travelDist = distance * (0.5 + Math.random() * 0.5);
      
      const endX = x + Math.cos(angle) * travelDist;
      const endY = y + Math.sin(angle) * travelDist;

      this.scene.tweens.add({
        targets: particle,
        x: endX,
        y: endY,
        scale: { from: 0.5, to: 2 },
        alpha: 0,
        delay: i * 30,
        duration: 2000,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      });

      // Trail effect
      if (i % 3 === 0) {
        const trail = this.scene.add.circle(x, y, 1, 0xff00ff, 0.4);
        trail.setDepth(69);
        
        this.scene.tweens.add({
          targets: trail,
          x: endX,
          y: endY,
          alpha: 0,
          delay: i * 30 + 100,
          duration: 2500,
          onComplete: () => trail.destroy()
        });
      }
    }
  }

  update() {
    // Update all organic growth animations
    const time = this.scene.time.now;
    this.growthNodes.forEach((growth, key) => {
      this.drawOrganicBlob(growth, growth.displayWidth || 30);
    });

    // Spawn ambient decay particles at high infection levels
    const infectionLevel = this.scene.getInfectionLevel();
    if (infectionLevel > 50 && Math.random() < 0.05) {
      const x = Phaser.Math.Between(100, 1900);
      const y = Phaser.Math.Between(100, 550);
      this.createDecayParticles(x, y, 50, 3);
    }
  }

  destroy() {
    this.tendrilGroups.forEach(group => group.clear(true, true));
    this.decayParticles.clear(true, true);
    this.growthNodes.forEach(growth => growth.destroy());
    this.growthNodes.clear();
  }
}
