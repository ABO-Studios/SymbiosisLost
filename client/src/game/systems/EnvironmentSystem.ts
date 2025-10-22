import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export class EnvironmentSystem {
  private scene: MainScene;
  private breathingWalls: Phaser.GameObjects.Rectangle[] = [];
  private lightFixtures: Phaser.GameObjects.Container[] = [];
  private fogParticles: Phaser.GameObjects.Group;
  private organicNodes: Phaser.GameObjects.Graphics[] = [];
  private pulseTimer: number = 0;

  constructor(scene: MainScene) {
    this.scene = scene;
    this.fogParticles = scene.add.group();
    
    this.createBreathingWalls();
    this.createFlickeringLights();
    this.createFogEffect();
    this.createOrganicNodes();
  }

  private createBreathingWalls() {
    // Create walls that will "breathe"
    const wallPositions = [
      { x: 0, y: 300, width: 20, height: 600 }, // Left wall
      { x: 2000, y: 300, width: 20, height: 600 }, // Right wall
    ];
    
    wallPositions.forEach(pos => {
      const wall = this.scene.add.rectangle(pos.x, pos.y, pos.width, pos.height, 0x333333);
      wall.setStrokeStyle(1, 0x555555);
      this.breathingWalls.push(wall);
    });
  }

  private createFlickeringLights() {
    // Create overhead light fixtures that flicker
    for (let x = 200; x < 2000; x += 300) {
      const container = this.scene.add.container(x, 100);
      
      // Light fixture body
      const fixture = this.scene.add.rectangle(0, 0, 60, 20, 0x444444);
      fixture.setStrokeStyle(1, 0x666666);
      
      // Light glow effect
      const glow = this.scene.add.circle(0, 10, 40, 0xffffaa, 0.15);
      
      // Light beam
      const beam = this.scene.add.rectangle(0, 100, 80, 180, 0xffffaa, 0.08);
      
      container.add([beam, glow, fixture]);
      this.lightFixtures.push(container);
    }
  }

  private createFogEffect() {
    // Create fog particles
    for (let i = 0; i < 50; i++) {
      const x = Phaser.Math.Between(0, 2000);
      const y = Phaser.Math.Between(400, 600);
      
      const fogParticle = this.scene.add.circle(x, y, Phaser.Math.Between(20, 40), 0x666666, 0.2);
      this.fogParticles.add(fogParticle);
      
      // Slow drift animation
      this.scene.tweens.add({
        targets: fogParticle,
        x: x + Phaser.Math.Between(-50, 50),
        y: y + Phaser.Math.Between(-20, 20),
        duration: Phaser.Math.Between(8000, 15000),
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
      });
    }
  }

  private createOrganicNodes() {
    // Create organic-looking nodes that grow with infection
    const nodePositions = [
      { x: 250, y: 550 },
      { x: 750, y: 520 },
      { x: 1250, y: 570 },
      { x: 1750, y: 540 }
    ];
    
    nodePositions.forEach(pos => {
      const node = this.scene.add.graphics();
      node.x = pos.x;
      node.y = pos.y;
      this.organicNodes.push(node);
    });
  }

  update() {
    const infectionLevel = this.scene.getInfectionLevel();
    const time = this.scene.time.now;
    
    this.updateBreathingWalls(time);
    this.updateFlickeringLights(infectionLevel, time);
    this.updateOrganicNodes(infectionLevel, time);
    this.updateFogEffect(infectionLevel, time);
  }

  private updateBreathingWalls(time: number) {
    const breathe = Math.sin(time * 0.002) * 0.5 + 0.5; // 0-1 range
    
    this.breathingWalls.forEach(wall => {
      const baseWidth = wall === this.breathingWalls[0] ? 20 : 20;
      wall.scaleX = 1 + breathe * 0.2;
      
      // Color shift with breathing
      const color = Phaser.Display.Color.Interpolate.ColorWithColor(
        { r: 51, g: 51, b: 51, a: 255 },
        { r: 68, g: 51, b: 68, a: 255 },
        100,
        breathe * 100
      );
      wall.setFillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b));
    });
  }

  private updateFlickeringLights(infectionLevel: number, time: number) {
    this.lightFixtures.forEach((fixture, index) => {
      const flickerChance = 0.01 + (infectionLevel / 100) * 0.05;
      
      // Get the glow and beam from the container
      const glow = fixture.list[1] as Phaser.GameObjects.Arc;
      const beam = fixture.list[0] as Phaser.GameObjects.Rectangle;
      
      if (Math.random() < flickerChance) {
        // Flicker effect - vary alpha
        const flickerAlpha = Math.random() * 0.15 + 0.05;
        glow.setAlpha(flickerAlpha);
        beam.setAlpha(flickerAlpha * 0.5);
        
        // Color shift with infection
        if (infectionLevel > 30) {
          const infectedColor = Phaser.Display.Color.Interpolate.ColorWithColor(
            { r: 255, g: 255, b: 170, a: 255 },
            { r: 255, g: 100, b: 255, a: 255 },
            100,
            infectionLevel
          );
          const color = Phaser.Display.Color.GetColor(infectedColor.r, infectedColor.g, infectedColor.b);
          glow.setFillStyle(color, flickerAlpha);
          beam.setFillStyle(color, flickerAlpha * 0.5);
        }
      } else {
        // Normal intensity
        const baseAlpha = 0.15;
        glow.setAlpha(baseAlpha);
        beam.setAlpha(baseAlpha * 0.5);
      }
      
      // Subtle pulsing
      const pulse = Math.sin(time * 0.003 + index) * 0.1 + 0.9;
      glow.setScale(pulse);
    });
  }

  private updateOrganicNodes(infectionLevel: number, time: number) {
    this.organicNodes.forEach((node, index) => {
      node.clear();
      
      if (infectionLevel > 20) {
        const growth = (infectionLevel - 20) / 80; // 0-1 scale
        const pulse = Math.sin(time * 0.004 + index * 0.5) * 0.3 + 0.7;
        const size = growth * pulse * 30;
        
        // Draw organic blob
        const points: number[] = [];
        const numPoints = 8;
        
        for (let i = 0; i < numPoints; i++) {
          const angle = (i / numPoints) * Math.PI * 2;
          const radius = size + Math.sin(time * 0.005 + angle + index) * size * 0.3;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          points.push(x, y);
        }
        
        // Fill the organic shape
        node.fillStyle(0x990099, 0.6 * growth);
        node.fillPoints(points, true);
        
        // Add pulsing border
        node.lineStyle(2, 0xff00ff, 0.8 * growth * pulse);
        node.strokePoints(points, true);
        
        // Add tendrils at high infection levels
        if (infectionLevel > 60) {
          this.drawTendrils(node, size, time, index);
        }
      }
    });
  }

  private drawTendrils(node: Phaser.GameObjects.Graphics, size: number, time: number, index: number) {
    const numTendrils = 4;
    
    for (let i = 0; i < numTendrils; i++) {
      const angle = (i / numTendrils) * Math.PI * 2 + time * 0.001;
      const length = size * 2 + Math.sin(time * 0.003 + i + index) * size;
      
      node.lineStyle(3, 0x990099, 0.7);
      node.beginPath();
      node.moveTo(0, 0);
      
      // Draw organic tendril
      for (let t = 0; t <= 1; t += 0.1) {
        const x = Math.cos(angle) * length * t;
        const y = Math.sin(angle) * length * t;
        const noise = Math.sin(t * Math.PI * 3 + time * 0.005) * size * 0.3;
        node.lineTo(x + noise, y + noise);
      }
      
      node.strokePath();
    }
  }

  private updateFogEffect(infectionLevel: number, time: number) {
    // Change fog color and density based on infection
    this.fogParticles.children.entries.forEach((particle, index) => {
      const fogParticle = particle as Phaser.GameObjects.Arc;
      
      if (infectionLevel > 0) {
        // Shift fog color towards infection color
        const color = Phaser.Display.Color.Interpolate.ColorWithColor(
          { r: 102, g: 102, b: 102, a: 255 },
          { r: 153, g: 0, b: 153, a: 255 },
          100,
          infectionLevel
        );
        
        fogParticle.setFillStyle(
          Phaser.Display.Color.GetColor(color.r, color.g, color.b),
          0.2 + (infectionLevel / 100) * 0.3
        );
        
        // Add pulsing effect to infected fog
        if (infectionLevel > 40) {
          const pulse = Math.sin(time * 0.003 + index * 0.2) * 0.1 + 0.9;
          fogParticle.setScale(pulse);
        }
      }
    });
  }
}
