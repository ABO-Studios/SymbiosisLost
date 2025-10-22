import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';
import { SaveSystem } from './SaveSystem';

export class PauseMenu {
  private scene: MainScene;
  private container?: Phaser.GameObjects.Container;
  private isPaused: boolean = false;
  private pauseKey!: Phaser.Input.Keyboard.Key;
  private selectedSlot: number = 0;
  private menuItems: Phaser.GameObjects.Text[] = [];

  constructor(scene: MainScene) {
    this.scene = scene;
    this.setupControls();
  }

  private setupControls() {
    this.pauseKey = this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    
    this.pauseKey.on('down', () => {
      if (this.isPaused) {
        this.hide();
      } else {
        this.show();
      }
    });
  }

  show() {
    if (this.isPaused) return;
    
    this.isPaused = true;
    this.scene.scene.pause();
    
    this.createMenu();
  }

  hide() {
    if (!this.isPaused) return;
    
    this.isPaused = false;
    this.scene.scene.resume();
    
    if (this.container) {
      this.container.destroy();
      this.container = undefined;
    }
    
    this.menuItems = [];
  }

  private createMenu() {
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(2000);
    this.container.setScrollFactor(0);

    // Dark overlay
    const overlay = this.scene.add.rectangle(512, 288, 1024, 576, 0x000000, 0.85);
    this.container.add(overlay);

    // Menu background
    const menuBg = this.scene.add.rectangle(512, 288, 600, 400, 0x111111, 0.95);
    menuBg.setStrokeStyle(2, 0x990099);
    this.container.add(menuBg);

    // Title
    const title = this.scene.add.text(512, 120, 'PAUSED', {
      fontSize: '48px',
      fill: '#990099',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.container.add(title);

    // Menu options
    const options = [
      { text: 'Resume (ESC)', action: () => this.hide() },
      { text: 'Save to Slot 1', action: () => this.saveToSlot(0) },
      { text: 'Save to Slot 2', action: () => this.saveToSlot(1) },
      { text: 'Save to Slot 3', action: () => this.saveToSlot(2) },
      { text: 'Load Game', action: () => this.showLoadMenu() },
      { text: 'Restart Game', action: () => this.restartGame() }
    ];

    options.forEach((option, index) => {
      const y = 200 + index * 45;
      const menuItem = this.scene.add.text(512, y, option.text, {
        fontSize: '24px',
        fill: '#ffffff',
        fontFamily: 'monospace'
      }).setOrigin(0.5);
      
      menuItem.setInteractive({ useHandCursor: true });
      
      menuItem.on('pointerover', () => {
        menuItem.setColor('#990099');
        menuItem.setFontSize('26px');
      });
      
      menuItem.on('pointerout', () => {
        menuItem.setColor('#ffffff');
        menuItem.setFontSize('24px');
      });
      
      menuItem.on('pointerdown', () => {
        option.action();
      });
      
      this.container.add(menuItem);
      this.menuItems.push(menuItem);
    });

    // Instructions
    const instructions = this.scene.add.text(512, 500, 'Press ESC to resume', {
      fontSize: '14px',
      fill: '#666666',
      fontFamily: 'monospace'
    }).setOrigin(0.5);
    this.container.add(instructions);
  }

  private saveToSlot(slotId: number) {
    const success = SaveSystem.saveGame(this.scene, slotId);
    
    if (success) {
      this.showMessage(`Game saved to Slot ${slotId + 1}!`);
    } else {
      this.showMessage('Failed to save game.', true);
    }
  }

  private showLoadMenu() {
    if (!this.container) return;
    
    // Clear current menu
    this.container.removeAll(true);

    // Dark overlay
    const overlay = this.scene.add.rectangle(512, 288, 1024, 576, 0x000000, 0.85);
    this.container.add(overlay);

    // Menu background
    const menuBg = this.scene.add.rectangle(512, 288, 600, 450, 0x111111, 0.95);
    menuBg.setStrokeStyle(2, 0x990099);
    this.container.add(menuBg);

    // Title
    const title = this.scene.add.text(512, 100, 'LOAD GAME', {
      fontSize: '36px',
      fill: '#990099',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.container.add(title);

    // Load auto-save option
    const autoSave = SaveSystem.loadAutoSave();
    const autoSaveText = this.scene.add.text(512, 160, 
      autoSave ? `Auto-Save (${new Date(autoSave.timestamp).toLocaleString()})` : 'No Auto-Save', 
      {
        fontSize: '18px',
        fill: autoSave ? '#00ff00' : '#666666',
        fontFamily: 'monospace'
      }
    ).setOrigin(0.5);
    
    if (autoSave) {
      autoSaveText.setInteractive({ useHandCursor: true });
      autoSaveText.on('pointerover', () => autoSaveText.setColor('#990099'));
      autoSaveText.on('pointerout', () => autoSaveText.setColor('#00ff00'));
      autoSaveText.on('pointerdown', () => {
        this.loadSave(autoSave);
      });
    }
    this.container.add(autoSaveText);

    // Load save slots
    const saves = SaveSystem.getAllSaves();
    saves.forEach((save, index) => {
      const y = 210 + index * 60;
      const slotText = this.scene.add.text(512, y, 
        save ? `Slot ${index + 1}: ${new Date(save.timestamp).toLocaleString()}` : `Slot ${index + 1}: Empty`,
        {
          fontSize: '18px',
          fill: save ? '#ffffff' : '#666666',
          fontFamily: 'monospace'
        }
      ).setOrigin(0.5);
      
      if (save) {
        const infoText = this.scene.add.text(512, y + 20, 
          `Infection: ${save.infectionLevel}% | Survivors: ${save.currentSurvivorIndex}/4`,
          {
            fontSize: '12px',
            fill: '#999999',
            fontFamily: 'monospace'
          }
        ).setOrigin(0.5);
        this.container.add(infoText);

        slotText.setInteractive({ useHandCursor: true });
        slotText.on('pointerover', () => slotText.setColor('#990099'));
        slotText.on('pointerout', () => slotText.setColor('#ffffff'));
        slotText.on('pointerdown', () => {
          this.loadSave(save);
        });
      }
      
      this.container.add(slotText);
    });

    // Back button
    const backBtn = this.scene.add.text(512, 480, 'Back', {
      fontSize: '20px',
      fill: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5);
    
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => backBtn.setColor('#990099'));
    backBtn.on('pointerout', () => backBtn.setColor('#ffffff'));
    backBtn.on('pointerdown', () => {
      this.hide();
      this.show();
    });
    this.container.add(backBtn);
  }

  private loadSave(saveData: any) {
    this.hide();
    this.scene.loadGameState(saveData);
  }

  private restartGame() {
    this.hide();
    this.scene.scene.restart();
  }

  private showMessage(message: string, isError: boolean = false) {
    const messageText = this.scene.add.text(512, 520, message, {
      fontSize: '18px',
      fill: isError ? '#ff0000' : '#00ff00',
      fontFamily: 'monospace',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);
    
    messageText.setScrollFactor(0);
    messageText.setDepth(2001);

    this.scene.tweens.add({
      targets: messageText,
      alpha: 0,
      y: 500,
      duration: 2000,
      delay: 1000,
      onComplete: () => messageText.destroy()
    });
  }

  isPauseMenuVisible(): boolean {
    return this.isPaused;
  }
}
