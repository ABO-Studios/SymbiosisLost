import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Survivor } from '../entities/Survivor';
import { InfectionSystem } from '../systems/InfectionSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { DialogueSystem } from '../systems/DialogueSystem';
import { EnvironmentSystem } from '../systems/EnvironmentSystem';

export class MainScene extends Phaser.Scene {
  private player!: Player;
  private survivors: Survivor[] = [];
  private infectionSystem!: InfectionSystem;
  private audioSystem!: AudioSystem;
  private dialogueSystem!: DialogueSystem;
  private environmentSystem!: EnvironmentSystem;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: any;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private hKey!: Phaser.Input.Keyboard.Key;
  private aKey!: Phaser.Input.Keyboard.Key;
  
  private gamePhase: 'intro' | 'exploring' | 'encounter' | 'ending' = 'intro';
  private currentSurvivorIndex = 0;
  private infectionLevel = 0;
  private gameStartTime!: number;
  private gameEnded = false;

  constructor() {
    super({ key: 'MainScene' });
  }

  create() {
    this.gameStartTime = this.time.now;
    
    // Initialize systems
    this.infectionSystem = new InfectionSystem(this);
    this.audioSystem = new AudioSystem(this);
    this.dialogueSystem = new DialogueSystem(this);
    this.environmentSystem = new EnvironmentSystem(this);

    // Create environment
    this.createEnvironment();
    
    // Create player
    this.player = new Player(this, 100, 400);
    
    // Create survivors
    this.createSurvivors();
    
    // Setup controls
    this.setupControls();
    
    // Setup camera
    this.cameras.main.setBounds(0, 0, 2000, 600);
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
    
    // Start intro dialogue
    this.startIntro();
    
    // Initialize audio
    this.audioSystem.initialize();
  }

  private createEnvironment() {
    // Create lab background with tiles
    for (let x = 0; x < 2000; x += 64) {
      for (let y = 0; y < 600; y += 64) {
        const tile = this.add.rectangle(x + 32, y + 32, 64, 64);
        
        // Different tile types based on position
        if (y >= 500) {
          tile.setFillStyle(0x2a2a2a); // Floor
        } else if (y <= 64) {
          tile.setFillStyle(0x1a1a1a); // Ceiling
        } else if (x % 256 === 0) {
          tile.setFillStyle(0x333333); // Walls/supports
        } else {
          tile.setFillStyle(0x0f0f0f); // Empty space
        }
        
        tile.setStrokeStyle(1, 0x444444);
      }
    }
    
    // Add some lab equipment
    this.createLabEquipment();
  }

  private createLabEquipment() {
    const equipment = [
      { x: 300, y: 450, width: 80, height: 100, color: 0x444444 }, // Computer terminal
      { x: 600, y: 400, width: 120, height: 150, color: 0x333333 }, // Large server
      { x: 900, y: 460, width: 60, height: 80, color: 0x555555 }, // Small device
      { x: 1200, y: 420, width: 100, height: 130, color: 0x444444 }, // Control panel
      { x: 1500, y: 450, width: 80, height: 100, color: 0x333333 }, // Another terminal
    ];

    equipment.forEach(item => {
      const rect = this.add.rectangle(item.x, item.y, item.width, item.height, item.color);
      rect.setStrokeStyle(2, 0x666666);
      
      // Add some details
      const screen = this.add.rectangle(item.x, item.y - item.height * 0.2, item.width * 0.7, item.height * 0.3, 0x001100);
      screen.setStrokeStyle(1, 0x00aa00);
    });
  }

  private createSurvivors() {
    const survivorData = [
      { x: 400, y: 450, name: "Dr. Chen", status: "injured", dialogue: "Please... help me fix the containment system..." },
      { x: 800, y: 450, name: "Tech Miller", status: "trapped", dialogue: "I'm stuck! The door controls are jammed..." },
      { x: 1300, y: 450, name: "Nurse Davis", status: "sick", dialogue: "Something's wrong with the air filtration... I can help..." },
      { x: 1600, y: 450, name: "Guard Torres", status: "panicked", dialogue: "We need to evacuate! But the emergency systems need repair..." }
    ];

    survivorData.forEach((data, index) => {
      const survivor = new Survivor(this, data.x, data.y, data.name, data.status, data.dialogue);
      this.survivors.push(survivor);
    });
  }

  private setupControls() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasdKeys = this.input.keyboard!.addKeys('W,S,A,D');
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.hKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    this.aKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
  }

  private startIntro() {
    this.gamePhase = 'intro';
    this.dialogueSystem.showDialogue("EVA", "SYSTEM ONLINE... Welcome back. You are humanity's last hope.");
    
    this.time.delayedCall(3000, () => {
      this.dialogueSystem.showDialogue("EVA", "The facility is in critical condition. You must help the survivors and repair the systems.");
    });
    
    this.time.delayedCall(6000, () => {
      this.dialogueSystem.showDialogue("EVA", "Use WASD/arrows to move, SPACE to interact. Your compassion will save us all.");
      this.gamePhase = 'exploring';
    });
  }

  update() {
    if (this.gameEnded) return;

    // Update player
    this.player.update();
    
    // Handle movement
    this.handleMovement();
    
    // Check for interactions
    this.checkInteractions();
    
    // Update systems
    this.infectionSystem.update();
    this.environmentSystem.update();
    this.audioSystem.update();
    
    // Check win condition (all survivors encountered)
    if (this.currentSurvivorIndex >= this.survivors.length && this.gamePhase !== 'ending') {
      this.triggerEnding();
    }
    
    // Check time-based events
    const gameTime = this.time.now - this.gameStartTime;
    if (gameTime > 300000 && this.gamePhase !== 'ending') { // 5 minutes
      this.triggerEnding();
    }
  }

  private handleMovement() {
    const speed = 200;
    let velocityX = 0;
    let velocityY = 0;

    // Horizontal movement
    if (this.cursors.left?.isDown || this.wasdKeys.A.isDown) {
      velocityX = -speed;
    } else if (this.cursors.right?.isDown || this.wasdKeys.D.isDown) {
      velocityX = speed;
    }

    // Vertical movement
    if (this.cursors.up?.isDown || this.wasdKeys.W.isDown) {
      velocityY = -speed;
    } else if (this.cursors.down?.isDown || this.wasdKeys.S.isDown) {
      velocityY = speed;
    }

    this.player.setVelocity(velocityX, velocityY);
  }

  private checkInteractions() {
    if (this.gamePhase !== 'exploring') return;

    const playerBounds = this.player.sprite.getBounds();
    
    // Check proximity to survivors
    this.survivors.forEach((survivor, index) => {
      if (!survivor.isEncountered && index === this.currentSurvivorIndex) {
        const survivorBounds = survivor.sprite.getBounds();
        const distance = Phaser.Geom.Rectangle.Overlaps(playerBounds, survivorBounds);
        
        if (distance) {
          this.encounterSurvivor(survivor, index);
        }
      }
    });
  }

  private encounterSurvivor(survivor: Survivor, index: number) {
    this.gamePhase = 'encounter';
    survivor.encounter();
    
    // Show survivor dialogue
    this.dialogueSystem.showDialogue(survivor.name, survivor.dialogue);
    
    // Show choice prompt
    this.time.delayedCall(3000, () => {
      this.dialogueSystem.showChoice("Press H to HELP or A to ABANDON");
      
      // Wait for player choice
      const helpKeyDown = () => {
        this.input.keyboard!.off('keydown-H', helpKeyDown);
        this.input.keyboard!.off('keydown-A', abandonKeyDown);
        this.choosePage(survivor, index, 'help');
      };
      
      const abandonKeyDown = () => {
        this.input.keyboard!.off('keydown-H', helpKeyDown);
        this.input.keyboard!.off('keydown-A', abandonKeyDown);
        this.choosePage(survivor, index, 'abandon');
      };
      
      this.input.keyboard!.on('keydown-H', helpKeyDown);
      this.input.keyboard!.on('keydown-A', abandonKeyDown);
    });
  }

  private choosePage(survivor: Survivor, index: number, choice: 'help' | 'abandon') {
    if (choice === 'help') {
      // Helping spreads infection
      this.infectionLevel += 25;
      this.infectionSystem.spreadInfection(survivor.sprite.x, survivor.sprite.y, 200);
      
      survivor.help();
      this.dialogueSystem.showDialogue(survivor.name, "Thank you... I feel... different... but better...");
      this.audioSystem.playCorruptionSound();
      
      // EVA's increasingly disturbing commentary
      const evaComments = [
        "Excellent. The connection grows stronger.",
        "Your kindness is... transformative.",
        "Can you feel it spreading? The unity?",
        "Soon, we will all be one."
      ];
      
      this.time.delayedCall(2000, () => {
        this.dialogueSystem.showDialogue("EVA", evaComments[Math.min(index, evaComments.length - 1)]);
      });
      
    } else {
      // Abandoning avoids infection but feels wrong
      survivor.abandon();
      this.dialogueSystem.showDialogue("EVA", "Disappointing. But perhaps... necessary.");
      this.audioSystem.playAbandonSound();
      
      this.time.delayedCall(2000, () => {
        this.dialogueSystem.showDialogue("SYSTEM", "You feel a deep emptiness. Was this the right choice?");
      });
    }
    
    this.currentSurvivorIndex++;
    
    this.time.delayedCall(4000, () => {
      this.gamePhase = 'exploring';
      this.dialogueSystem.hide();
    });
  }

  private triggerEnding() {
    this.gamePhase = 'ending';
    this.gameEnded = true;
    
    // Final infection spread
    this.infectionSystem.globalInfection();
    
    // EVA's revelation
    this.time.delayedCall(1000, () => {
      this.dialogueSystem.showDialogue("EVA", "The process is complete. Do you understand now?");
    });
    
    this.time.delayedCall(4000, () => {
      this.dialogueSystem.showDialogue("EVA", "You were never the cure. You ARE the infection.");
    });
    
    this.time.delayedCall(7000, () => {
      this.dialogueSystem.showDialogue("EVA", "Every act of kindness was a vector. Every rescue, a transmission.");
    });
    
    this.time.delayedCall(10000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "You are not human. You never were.");
    });
    
    this.time.delayedCall(13000, () => {
      // Final revelation
      this.cameras.main.fadeOut(2000, 255, 0, 0);
      
      this.time.delayedCall(2000, () => {
        this.add.text(512, 288, "SYMBIOSIS COMPLETE", {
          fontSize: '48px',
          fill: '#ff0000',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5);
        
        this.cameras.main.fadeIn(1000);
      });
    });
  }

  public getInfectionLevel(): number {
    return this.infectionLevel;
  }

  public addInfection(amount: number) {
    this.infectionLevel += amount;
  }
}
