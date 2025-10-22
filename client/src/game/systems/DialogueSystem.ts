import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export class DialogueSystem {
  private scene: MainScene;
  private dialogueBox?: Phaser.GameObjects.Container;
  private nameText?: Phaser.GameObjects.Text;
  private messageText?: Phaser.GameObjects.Text;
  private choiceText?: Phaser.GameObjects.Text;
  private background?: Phaser.GameObjects.Rectangle;
  private isVisible: boolean = false;

  constructor(scene: MainScene) {
    this.scene = scene;
  }

  showDialogue(speaker: string, message: string) {
    this.createDialogueBox();
    
    if (this.nameText && this.messageText) {
      this.nameText.setText(speaker);
      this.messageText.setText('');
      
      // Typewriter effect
      this.typeMessage(message);
    }
    
    this.show();
  }

  showChoice(message: string) {
    if (!this.choiceText) {
      this.createChoiceBox();
    }
    
    if (this.choiceText) {
      this.choiceText.setText(message);
      this.choiceText.setVisible(true);
    }
  }

  private createDialogueBox() {
    if (this.dialogueBox) return;
    
    // Create container
    this.dialogueBox = this.scene.add.container(0, 0);
    this.dialogueBox.setDepth(1000);
    
    // Background
    this.background = this.scene.add.rectangle(512, 500, 900, 120, 0x000000, 0.8);
    this.background.setStrokeStyle(2, 0x666666);
    
    // Name text
    this.nameText = this.scene.add.text(120, 460, '', {
      fontSize: '18px',
      fill: '#00ff00',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    });
    
    // Message text
    this.messageText = this.scene.add.text(120, 485, '', {
      fontSize: '14px',
      fill: '#ffffff',
      fontFamily: 'monospace',
      wordWrap: { width: 780 }
    });
    
    // Add to container
    this.dialogueBox.add([this.background, this.nameText, this.messageText]);
    
    // Set to follow camera
    this.dialogueBox.setScrollFactor(0);
  }

  private createChoiceBox() {
    if (!this.dialogueBox) return;
    
    this.choiceText = this.scene.add.text(512, 420, '', {
      fontSize: '16px',
      fill: '#ffff00',
      fontFamily: 'monospace',
      align: 'center',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);
    
    this.choiceText.setScrollFactor(0);
    this.choiceText.setVisible(false);
    this.dialogueBox.add(this.choiceText);
  }

  private typeMessage(message: string) {
    if (!this.messageText) return;
    
    let index = 0;
    const typeSpeed = 30; // milliseconds per character
    
    const typeTimer = this.scene.time.addEvent({
      delay: typeSpeed,
      callback: () => {
        if (index < message.length) {
          this.messageText!.text += message[index];
          index++;
          
          // Add typing sound effect (using existing audio system)
          if (index % 3 === 0) {
            // Could add a subtle typing sound here
          }
        } else {
          typeTimer.destroy();
        }
      },
      loop: true
    });
  }

  private show() {
    if (this.dialogueBox && !this.isVisible) {
      this.dialogueBox.setVisible(true);
      this.isVisible = true;
      
      // Slide in animation
      this.dialogueBox.y = 100;
      this.scene.tweens.add({
        targets: this.dialogueBox,
        y: 0,
        duration: 300,
        ease: 'Power2'
      });
    }
  }

  hide() {
    if (this.dialogueBox && this.isVisible) {
      this.scene.tweens.add({
        targets: this.dialogueBox,
        y: 100,
        alpha: 0,
        duration: 300,
        ease: 'Power2',
        onComplete: () => {
          this.dialogueBox!.setVisible(false);
          this.isVisible = false;
          
          if (this.choiceText) {
            this.choiceText.setVisible(false);
          }
        }
      });
    }
  }

  destroy() {
    if (this.dialogueBox) {
      this.dialogueBox.destroy();
    }
  }
}
