import Phaser from 'phaser';

export class Survivor {
  public sprite: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Rectangle;
  private statusIndicator: Phaser.GameObjects.Text;
  private scene: Phaser.Scene;
  public name: string;
  public status: string;
  public dialogue: string;
  public isEncountered: boolean = false;
  public isHelped: boolean = false;
  private originalColor: number;

  constructor(scene: Phaser.Scene, x: number, y: number, name: string, status: string, dialogue: string) {
    this.scene = scene;
    this.name = name;
    this.status = status;
    this.dialogue = dialogue;
    
    // Create container
    this.sprite = scene.add.container(x, y);
    
    // Create pixel art body with different colors based on status
    const colorMap: { [key: string]: number } = {
      'injured': 0xff6666,
      'trapped': 0x66ff66,
      'sick': 0xffff66,
      'panicked': 0xff66ff
    };
    
    this.originalColor = colorMap[status] || 0xcccccc;
    this.body = scene.add.rectangle(0, 0, 20, 28, this.originalColor);
    this.body.setStrokeStyle(1, 0x666666);
    
    // Create face
    const leftEye = scene.add.circle(-4, -6, 1, 0x000000);
    const rightEye = scene.add.circle(4, -6, 1, 0x000000);
    const mouth = scene.add.ellipse(0, 2, 4, 2, 0x333333);
    
    // Status indicator
    this.statusIndicator = scene.add.text(0, -20, status.toUpperCase(), {
      fontSize: '8px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);
    
    // Add to container
    this.sprite.add([this.body, leftEye, rightEye, mouth, this.statusIndicator]);
    
    // Add idle animation
    this.addIdleAnimation();
  }

  private addIdleAnimation() {
    // Subtle movement based on status
    const animationMap: { [key: string]: () => void } = {
      'injured': () => {
        // Slight swaying
        this.scene.tweens.add({
          targets: this.sprite,
          rotation: { from: -0.1, to: 0.1 },
          duration: 2000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      },
      'trapped': () => {
        // Struggling movement
        this.scene.tweens.add({
          targets: this.body,
          scaleX: { from: 1, to: 1.1 },
          duration: 1000,
          yoyo: true,
          repeat: -1
        });
      },
      'sick': () => {
        // Pulsing color
        this.scene.tweens.add({
          targets: this.body,
          alpha: { from: 1, to: 0.7 },
          duration: 1500,
          yoyo: true,
          repeat: -1
        });
      },
      'panicked': () => {
        // Quick shaking
        this.scene.tweens.add({
          targets: this.sprite,
          x: this.sprite.x + Phaser.Math.Between(-2, 2),
          duration: 200,
          repeat: -1,
          yoyo: true
        });
      }
    };
    
    const animation = animationMap[this.status];
    if (animation) {
      animation();
    }
  }

  encounter() {
    this.isEncountered = true;
    
    // Highlight when encountered
    this.body.setStrokeStyle(2, 0xffffff);
    
    // Stop idle animations
    this.scene.tweens.killTweensOf(this.sprite);
    this.scene.tweens.killTweensOf(this.body);
  }

  help() {
    this.isHelped = true;
    
    // Visual corruption when helped
    this.scene.tweens.add({
      targets: this.body,
      tint: { from: this.originalColor, to: 0x990099 },
      duration: 2000,
      ease: 'Power2'
    });
    
    // Add infection particles
    for (let i = 0; i < 10; i++) {
      const particle = this.scene.add.circle(
        this.sprite.x + Phaser.Math.Between(-20, 20),
        this.sprite.y + Phaser.Math.Between(-20, 20),
        2,
        0x990099
      );
      
      this.scene.tweens.add({
        targets: particle,
        alpha: { from: 1, to: 0 },
        scale: { from: 1, to: 2 },
        duration: 1000,
        onComplete: () => particle.destroy()
      });
    }
    
    this.statusIndicator.setText('CONNECTED');
    this.statusIndicator.setColor('#990099');
  }

  abandon() {
    // Visual indication of abandonment
    this.scene.tweens.add({
      targets: this.body,
      alpha: { from: 1, to: 0.3 },
      tint: { from: this.originalColor, to: 0x333333 },
      duration: 1000
    });
    
    this.statusIndicator.setText('ABANDONED');
    this.statusIndicator.setColor('#666666');
  }
}
