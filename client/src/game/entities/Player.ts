import Phaser from 'phaser';
import { PixelArt } from '../utils/PixelArt';

export class Player {
  public sprite: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Rectangle;
  private eyes: Phaser.GameObjects.Group;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    
    // Create container for player
    this.sprite = scene.add.container(x, y);
    
    // Create pixel art body
    this.body = scene.add.rectangle(0, 0, 24, 32, 0x0066ff);
    this.body.setStrokeStyle(1, 0x004499);
    
    // Create eyes
    this.eyes = scene.add.group();
    const leftEye = scene.add.circle(-6, -8, 2, 0xffffff);
    const rightEye = scene.add.circle(6, -8, 2, 0xffffff);
    const leftPupil = scene.add.circle(-6, -8, 1, 0x000000);
    const rightPupil = scene.add.circle(6, -8, 1, 0x000000);
    
    // Add to container
    this.sprite.add([this.body, leftEye, rightEye, leftPupil, rightPupil]);
    
    // Enable physics
    scene.physics.world.enable(this.sprite);
    const physicsBody = this.sprite.body as Phaser.Physics.Arcade.Body;
    physicsBody.setSize(24, 32);
    physicsBody.setCollideWorldBounds(true);
  }

  update() {
    // Add subtle breathing animation
    const time = this.scene.time.now;
    const breathe = Math.sin(time * 0.005) * 0.5;
    this.body.scaleY = 1 + breathe * 0.05;
    
    // Add walking animation when moving
    const physicsBody = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (physicsBody.velocity.x !== 0 || physicsBody.velocity.y !== 0) {
      const walkCycle = Math.sin(time * 0.01) * 2;
      this.sprite.rotation = walkCycle * 0.02;
    } else {
      this.sprite.rotation = 0;
    }
  }

  setVelocity(x: number, y: number) {
    const physicsBody = this.sprite.body as Phaser.Physics.Arcade.Body;
    physicsBody.setVelocity(x, y);
    
    // Flip sprite based on movement direction
    if (x < 0) {
      this.sprite.scaleX = -1;
    } else if (x > 0) {
      this.sprite.scaleX = 1;
    }
  }

  getX(): number {
    return this.sprite.x;
  }

  getY(): number {
    return this.sprite.y;
  }
}
