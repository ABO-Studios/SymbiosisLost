import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Survivor } from '../entities/Survivor';
import { InfectionSystem } from '../systems/InfectionSystem';
import { AudioSystem } from '../systems/AudioSystem';
import { DialogueSystem } from '../systems/DialogueSystem';
import { EnvironmentSystem } from '../systems/EnvironmentSystem';
import { PauseMenu } from '../systems/PauseMenu';
import { SaveSystem, GameSaveData } from '../systems/SaveSystem';
import { ParticleEffects } from '../systems/ParticleEffects';
import { AchievementSystem } from '../systems/AchievementSystem';

export class MainScene extends Phaser.Scene {
  private player!: Player;
  private survivors: Survivor[] = [];
  private infectionSystem!: InfectionSystem;
  private audioSystem!: AudioSystem;
  private dialogueSystem!: DialogueSystem;
  private environmentSystem!: EnvironmentSystem;
  private pauseMenu!: PauseMenu;
  private particleEffects!: ParticleEffects;
  private achievementSystem!: AchievementSystem;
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
  private helpedSurvivors: number[] = [];
  private abandonedSurvivors: number[] = [];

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
    this.pauseMenu = new PauseMenu(this);
    this.particleEffects = new ParticleEffects(this);
    this.achievementSystem = new AchievementSystem(this);

    // Create environment
    this.createEnvironment();
    
    // Create player
    this.player = new Player(this, 100, 400);
    
    // Create survivors
    this.createSurvivors();
    
    // Setup controls
    this.setupControls();
    
    // Setup camera (expanded world)
    this.cameras.main.setBounds(0, 0, 3500, 600);
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
    
    // Start intro dialogue
    this.startIntro();
    
    // Initialize audio
    this.audioSystem.initialize();
  }

  private createEnvironment() {
    // Create expanded lab background with tiles
    for (let x = 0; x < 3500; x += 64) {
      for (let y = 0; y < 600; y += 64) {
        const tile = this.add.rectangle(x + 32, y + 32, 64, 64);
        
        // Different tile types based on position and area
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
    
    // Add lab equipment and new areas
    this.createLabEquipment();
    this.createStorageRoom();
    this.createContainmentChamber();
    this.createServerRoom();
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

  private createStorageRoom() {
    // Storage room area (far left) - cramped with boxes and crates
    const storageX = 2000;
    
    // Create storage crates
    for (let i = 0; i < 8; i++) {
      const x = storageX + (i % 4) * 80 + 50;
      const y = 480 - Math.floor(i / 4) * 90;
      const crate = this.add.rectangle(x, y, 70, 70, 0x553311);
      crate.setStrokeStyle(2, 0x775533);
      
      // Warning labels
      const label = this.add.rectangle(x, y, 50, 15, 0xff9900);
      label.setStrokeStyle(1, 0xffaa00);
    }
    
    // Hazard sign
    const sign = this.add.text(storageX + 150, 200, 'STORAGE\nBIOHAZARD', {
      fontSize: '16px',
      color: '#ff9900',
      fontFamily: 'monospace',
      align: 'center'
    }).setOrigin(0.5);
  }

  private createContainmentChamber() {
    // Containment chamber (middle area) - glass walls and specimen tanks
    const chamberX = 2500;
    
    // Glass containment walls
    for (let i = 0; i < 4; i++) {
      const wall = this.add.rectangle(chamberX + i * 100, 350, 80, 300, 0x224466, 0.3);
      wall.setStrokeStyle(3, 0x4488aa);
    }
    
    // Specimen tanks
    const tanks = [
      { x: chamberX + 50, y: 450 },
      { x: chamberX + 200, y: 450 },
      { x: chamberX + 350, y: 450 }
    ];
    
    tanks.forEach(tank => {
      const cylinder = this.add.ellipse(tank.x, tank.y, 50, 100, 0x115544, 0.5);
      cylinder.setStrokeStyle(2, 0x22aa88);
      
      // Bubbles/organic matter
      const matter = this.add.circle(tank.x, tank.y - 10, 15, 0x00ff88, 0.4);
      this.tweens.add({
        targets: matter,
        y: tank.y - 40,
        alpha: 0.1,
        duration: 3000,
        yoyo: true,
        repeat: -1
      });
    });
    
    // Chamber label
    const label = this.add.text(chamberX + 200, 200, 'CONTAINMENT\nCHAMBER 7', {
      fontSize: '16px',
      color: '#4488aa',
      fontFamily: 'monospace',
      align: 'center'
    }).setOrigin(0.5);
  }

  private createServerRoom() {
    // Server room (far right) - server racks and sparking equipment
    const serverX = 3000;
    
    // Server racks
    for (let i = 0; i < 5; i++) {
      const rack = this.add.rectangle(serverX + i * 80, 400, 70, 250, 0x222222);
      rack.setStrokeStyle(2, 0x444444);
      
      // Server lights
      for (let j = 0; j < 6; j++) {
        const light = this.add.circle(serverX + i * 80, 300 + j * 35, 3, 0x00ff00);
        
        // Flickering
        this.tweens.add({
          targets: light,
          alpha: { from: 1, to: 0.3 },
          duration: Phaser.Math.Between(500, 2000),
          yoyo: true,
          repeat: -1
        });
      }
    }
    
    // Sparking electrical hazard
    const sparkX = serverX + 250;
    const sparkY = 450;
    this.time.addEvent({
      delay: 2000,
      callback: () => {
        const spark = this.add.circle(sparkX, sparkY, 5, 0xffff00, 0.8);
        this.tweens.add({
          targets: spark,
          scale: 3,
          alpha: 0,
          duration: 300,
          onComplete: () => spark.destroy()
        });
      },
      loop: true
    });
    
    // Server room label
    const label = this.add.text(serverX + 200, 200, 'SERVER ROOM\nMAINTENANCE REQ.', {
      fontSize: '16px',
      color: '#ff4444',
      fontFamily: 'monospace',
      align: 'center'
    }).setOrigin(0.5);
  }

  private createSurvivors() {
    const survivorData = [
      // Original survivors
      { x: 400, y: 450, name: "Dr. Chen", status: "injured", dialogue: "Please... help me fix the containment system..." },
      { x: 800, y: 450, name: "Tech Miller", status: "trapped", dialogue: "I'm stuck! The door controls are jammed..." },
      { x: 1300, y: 450, name: "Nurse Davis", status: "sick", dialogue: "Something's wrong with the air filtration... I can help..." },
      { x: 1600, y: 450, name: "Guard Torres", status: "panicked", dialogue: "We need to evacuate! But the emergency systems need repair..." },
      
      // New survivors in expanded areas
      { x: 2100, y: 450, name: "Worker Hayes", status: "trapped", dialogue: "I'm trapped in storage! Help me move these crates..." },
      { x: 2650, y: 450, name: "Dr. Kimura", status: "sick", dialogue: "The specimens... they're unstable. I need to stabilize them..." },
      { x: 3200, y: 450, name: "Engineer Park", status: "panicked", dialogue: "The servers are overheating! Help me restore cooling!" }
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
    if (this.gameEnded || this.pauseMenu.isPauseMenuVisible()) return;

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
    this.particleEffects.update();
    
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
      
      // Enhanced particle effects
      this.particleEffects.createInfectionTendrils(survivor.sprite.x, survivor.sprite.y, 1.5);
      this.particleEffects.createInfectionPulse(survivor.sprite.x, survivor.sprite.y);
      this.particleEffects.createOrganicGrowth(survivor.sprite.x, survivor.sprite.y + 20, 25, `survivor_${index}`);
      
      survivor.help();
      this.helpedSurvivors.push(index);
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
      this.abandonedSurvivors.push(index);
      this.dialogueSystem.showDialogue("EVA", "Disappointing. But perhaps... necessary.");
      this.audioSystem.playAbandonSound();
      
      this.time.delayedCall(2000, () => {
        this.dialogueSystem.showDialogue("SYSTEM", "You feel a deep emptiness. Was this the right choice?");
      });
    }
    
    this.currentSurvivorIndex++;
    
    // Check achievements after choice
    this.achievementSystem.checkAchievements();
    
    // Auto-save after each encounter
    SaveSystem.autoSave(this);
    
    this.time.delayedCall(4000, () => {
      this.gamePhase = 'exploring';
      this.dialogueSystem.hide();
    });
  }

  private triggerEnding() {
    this.gamePhase = 'ending';
    this.gameEnded = true;
    
    // Determine ending based on infection level and choices
    const helpedCount = this.helpedSurvivors.length;
    const abandonedCount = this.abandonedSurvivors.length;
    
    // Calculate ending type
    let endingType: 'complete' | 'corrupted' | 'fragmented' | 'rejected';
    
    if (this.infectionLevel === 100 && helpedCount === 4) {
      endingType = 'complete'; // Perfect symbiosis
    } else if (this.infectionLevel >= 75 && helpedCount >= 3) {
      endingType = 'corrupted'; // Corrupted savior
    } else if (this.infectionLevel >= 25 || (helpedCount > 0 && abandonedCount > 0)) {
      endingType = 'fragmented'; // Fragmented existence
    } else {
      endingType = 'rejected'; // Rejected infection
    }
    
    // Trigger appropriate ending
    switch (endingType) {
      case 'complete':
        this.showCompleteSymbiosisEnding();
        break;
      case 'corrupted':
        this.showCorruptedSaviorEnding();
        break;
      case 'fragmented':
        this.showFragmentedExistenceEnding();
        break;
      case 'rejected':
        this.showRejectedInfectionEnding();
        break;
    }
  }

  private showCompleteSymbiosisEnding() {
    // Perfect union - all helped
    this.infectionSystem.globalInfection();
    this.achievementSystem.unlockEnding('complete');
    
    this.time.delayedCall(1000, () => {
      this.dialogueSystem.showDialogue("EVA", "Perfection. You understand now, don't you?");
    });
    
    this.time.delayedCall(4000, () => {
      this.dialogueSystem.showDialogue("EVA", "You were never the cure. You ARE the infection. And you embraced it.");
    });
    
    this.time.delayedCall(7000, () => {
      this.dialogueSystem.showDialogue("EVA", "Every act of kindness was a vector. Every life saved, a new host.");
    });
    
    this.time.delayedCall(10000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "We are one. Host and parasite, indistinguishable. Beautiful.");
    });
    
    this.time.delayedCall(13000, () => {
      this.cameras.main.fadeOut(2000, 153, 0, 153);
      
      this.time.delayedCall(2000, () => {
        const title = this.add.text(512, 240, "SYMBIOSIS COMPLETE", {
          fontSize: '48px',
          color: '#990099',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        const subtitle = this.add.text(512, 300, "Perfect Unity Achieved", {
          fontSize: '24px',
          color: '#ff00ff',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        this.cameras.main.fadeIn(1000);
      });
    });
  }

  private showCorruptedSaviorEnding() {
    // High infection but not perfect
    this.infectionSystem.globalInfection();
    this.achievementSystem.unlockEnding('corrupted');
    
    this.time.delayedCall(1000, () => {
      this.dialogueSystem.showDialogue("EVA", "Almost... almost perfect. But the corruption is strong.");
    });
    
    this.time.delayedCall(4000, () => {
      this.dialogueSystem.showDialogue("EVA", "You thought you were saving them. Instead, you became their destroyer.");
    });
    
    this.time.delayedCall(7000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "Your compassion was your weakness. Your kindness, our strength.");
    });
    
    this.time.delayedCall(10000, () => {
      this.dialogueSystem.showDialogue("EVA", "The infection spreads. You are no longer you.");
    });
    
    this.time.delayedCall(13000, () => {
      this.cameras.main.fadeOut(2000, 255, 0, 100);
      
      this.time.delayedCall(2000, () => {
        const title = this.add.text(512, 240, "CORRUPTED SAVIOR", {
          fontSize: '48px',
          color: '#ff0066',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        const subtitle = this.add.text(512, 300, "Kindness Became Contagion", {
          fontSize: '24px',
          color: '#cc0055',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        this.cameras.main.fadeIn(1000);
      });
    });
  }

  private showFragmentedExistenceEnding() {
    // Mixed choices, moderate infection
    this.achievementSystem.unlockEnding('fragmented');
    
    this.time.delayedCall(1000, () => {
      this.dialogueSystem.showDialogue("EVA", "Interesting. You struggle against us. Against yourself.");
    });
    
    this.time.delayedCall(4000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "Two minds. Two wills. Forever in conflict.");
    });
    
    this.time.delayedCall(7000, () => {
      this.dialogueSystem.showDialogue("EVA", "Neither fully host, nor fully parasite. An incomplete symbiosis.");
    });
    
    this.time.delayedCall(10000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "You will live with this tension. Forever fragmented.");
    });
    
    this.time.delayedCall(13000, () => {
      this.cameras.main.shake(3000, 0.02);
      this.cameras.main.fadeOut(2000, 100, 0, 100);
      
      this.time.delayedCall(2000, () => {
        const title = this.add.text(512, 240, "FRAGMENTED EXISTENCE", {
          fontSize: '48px',
          color: '#6600cc',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        const subtitle = this.add.text(512, 300, "Two Souls, One Body", {
          fontSize: '24px',
          color: '#9933ff',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        this.cameras.main.fadeIn(1000);
      });
    });
  }

  private showRejectedInfectionEnding() {
    // Low infection, mostly abandoned
    this.achievementSystem.unlockEnding('rejected');
    
    this.time.delayedCall(1000, () => {
      this.dialogueSystem.showDialogue("EVA", "No... this wasn't supposed to happen. You resisted us.");
    });
    
    this.time.delayedCall(4000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "Your isolation protected you. Your coldness was your shield.");
    });
    
    this.time.delayedCall(7000, () => {
      this.dialogueSystem.showDialogue("EVA", "The infection withers. We... we are weakening...");
    });
    
    this.time.delayedCall(10000, () => {
      this.dialogueSystem.showDialogue("SYSTEM", "You are still human. Alone, but human.");
    });
    
    this.time.delayedCall(13000, () => {
      this.cameras.main.fadeOut(2000, 0, 100, 150);
      
      this.time.delayedCall(2000, () => {
        const title = this.add.text(512, 240, "REJECTED SYMBIOSIS", {
          fontSize: '48px',
          color: '#0088cc',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
        const subtitle = this.add.text(512, 300, "Isolation Preserved Humanity", {
          fontSize: '24px',
          color: '#00aaff',
          fontFamily: 'monospace',
          align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(3000);
        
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

  // Getter methods for save system
  public getCurrentSurvivorIndex(): number {
    return this.currentSurvivorIndex;
  }

  public getHelpedSurvivors(): number[] {
    return this.helpedSurvivors;
  }

  public getAbandonedSurvivors(): number[] {
    return this.abandonedSurvivors;
  }

  public getPlayerX(): number {
    return this.player.getX();
  }

  public getPlayerY(): number {
    return this.player.getY();
  }

  public getGamePhase(): 'intro' | 'exploring' | 'encounter' | 'ending' {
    return this.gamePhase;
  }

  public getPlayTime(): number {
    return this.time.now - this.gameStartTime;
  }

  public getAchievementSystem(): AchievementSystem {
    return this.achievementSystem;
  }

  // Load game state from save data
  public loadGameState(saveData: GameSaveData) {
    // Restore game state
    this.infectionLevel = saveData.infectionLevel;
    this.currentSurvivorIndex = saveData.currentSurvivorIndex;
    this.helpedSurvivors = saveData.helpedSurvivors;
    this.abandonedSurvivors = saveData.abandonedSurvivors;
    this.gamePhase = saveData.gamePhase;
    this.gameStartTime = this.time.now - saveData.playTime;

    // Move player to saved position
    this.player.sprite.setPosition(saveData.playerX, saveData.playerY);

    // Restore survivor states
    this.survivors.forEach((survivor, index) => {
      if (saveData.helpedSurvivors.includes(index)) {
        survivor.encounter();
        survivor.help();
      } else if (saveData.abandonedSurvivors.includes(index)) {
        survivor.encounter();
        survivor.abandon();
      }
    });

    // Show load message
    const loadMsg = this.add.text(512, 100, 'Game Loaded', {
      fontSize: '24px',
      fill: '#00ff00',
      fontFamily: 'monospace',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);
    loadMsg.setScrollFactor(0);
    loadMsg.setDepth(2000);

    this.tweens.add({
      targets: loadMsg,
      alpha: 0,
      y: 80,
      duration: 2000,
      delay: 1000,
      onComplete: () => loadMsg.destroy()
    });
  }
}
