import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export class AchievementSystem {
  private scene: MainScene;
  private achievements: Map<string, Achievement> = new Map();
  private STORAGE_KEY = 'symbiosis_lost_achievements';

  constructor(scene: MainScene) {
    this.scene = scene;
    this.initializeAchievements();
    this.loadAchievements();
  }

  private initializeAchievements() {
    const achievementData: Achievement[] = [
      {
        id: 'kindness_corrupts',
        name: 'Kindness Corrupts',
        description: 'Help all survivors in the facility',
        unlocked: false
      },
      {
        id: 'living_environment',
        name: 'Living Environment',
        description: 'Witness the environment fully corrupted (100% infection)',
        unlocked: false
      },
      {
        id: 'contagious_compassion',
        name: 'Contagious Compassion',
        description: 'Help at least 5 survivors',
        unlocked: false
      },
      {
        id: 'empathy_test',
        name: 'Empathy Test',
        description: 'Make both kinds of choices (help and abandon)',
        unlocked: false
      },
      {
        id: 'complete_symbiosis',
        name: 'Perfect Unity',
        description: 'Achieve the Complete Symbiosis ending',
        unlocked: false
      },
      {
        id: 'rejected_parasite',
        name: 'Human Resilience',
        description: 'Achieve the Rejected Symbiosis ending',
        unlocked: false
      },
      {
        id: 'fragmented_soul',
        name: 'Torn Between',
        description: 'Achieve the Fragmented Existence ending',
        unlocked: false
      },
      {
        id: 'corrupted_hero',
        name: 'Fallen Savior',
        description: 'Achieve the Corrupted Savior ending',
        unlocked: false
      }
    ];

    achievementData.forEach(ach => {
      this.achievements.set(ach.id, ach);
    });
  }

  private loadAchievements() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored) as Achievement[];
        data.forEach(ach => {
          if (this.achievements.has(ach.id)) {
            this.achievements.set(ach.id, ach);
          }
        });
      }
    } catch (error) {
      console.error('Failed to load achievements:', error);
    }
  }

  private saveAchievements() {
    try {
      const data = Array.from(this.achievements.values());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save achievements:', error);
    }
  }

  unlock(achievementId: string) {
    const achievement = this.achievements.get(achievementId);
    
    if (!achievement) {
      console.warn(`Achievement ${achievementId} not found`);
      return;
    }

    if (achievement.unlocked) {
      // Already unlocked
      return;
    }

    // Unlock the achievement
    achievement.unlocked = true;
    achievement.unlockedAt = Date.now();
    this.saveAchievements();

    // Show unlock notification
    this.showUnlockNotification(achievement);
  }

  private showUnlockNotification(achievement: Achievement) {
    const notification = this.scene.add.container(512, -100);
    notification.setDepth(5000);
    notification.setScrollFactor(0);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 400, 100, 0x000000, 0.9);
    bg.setStrokeStyle(3, 0xffaa00);
    
    // Achievement icon
    const icon = this.scene.add.text(-170, 0, '🏆', {
      fontSize: '40px'
    }).setOrigin(0.5);

    // Title
    const title = this.scene.add.text(0, -20, 'ACHIEVEMENT UNLOCKED', {
      fontSize: '14px',
      color: '#ffaa00',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Name
    const name = this.scene.add.text(0, 5, achievement.name, {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Description
    const desc = this.scene.add.text(0, 30, achievement.description, {
      fontSize: '12px',
      color: '#cccccc',
      fontFamily: 'monospace',
      wordWrap: { width: 350 }
    }).setOrigin(0.5);

    notification.add([bg, icon, title, name, desc]);

    // Slide in animation
    this.scene.tweens.add({
      targets: notification,
      y: 80,
      duration: 500,
      ease: 'Back.easeOut'
    });

    // Hold for a moment
    this.scene.time.delayedCall(3000, () => {
      // Slide out
      this.scene.tweens.add({
        targets: notification,
        y: -100,
        duration: 400,
        ease: 'Back.easeIn',
        onComplete: () => notification.destroy()
      });
    });
  }

  checkAchievements() {
    const helpedCount = this.scene.getHelpedSurvivors().length;
    const abandonedCount = this.scene.getAbandonedSurvivors().length;
    const infectionLevel = this.scene.getInfectionLevel();

    // Kindness Corrupts - Help all 7 survivors
    if (helpedCount === 7) {
      this.unlock('kindness_corrupts');
    }

    // Contagious Compassion - Help at least 5
    if (helpedCount >= 5) {
      this.unlock('contagious_compassion');
    }

    // Empathy Test - Make both kinds of choices
    if (helpedCount > 0 && abandonedCount > 0) {
      this.unlock('empathy_test');
    }

    // Living Environment - 100% infection
    if (infectionLevel >= 100) {
      this.unlock('living_environment');
    }
  }

  unlockEnding(endingType: 'complete' | 'corrupted' | 'fragmented' | 'rejected') {
    const endingMap = {
      'complete': 'complete_symbiosis',
      'corrupted': 'corrupted_hero',
      'fragmented': 'fragmented_soul',
      'rejected': 'rejected_parasite'
    };

    const achievementId = endingMap[endingType];
    if (achievementId) {
      this.unlock(achievementId);
    }
  }

  getAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  getUnlockedCount(): number {
    return Array.from(this.achievements.values()).filter(a => a.unlocked).length;
  }

  getTotalCount(): number {
    return this.achievements.size;
  }

  getProgress(): number {
    return (this.getUnlockedCount() / this.getTotalCount()) * 100;
  }

  resetAchievements() {
    this.achievements.forEach(ach => {
      ach.unlocked = false;
      ach.unlockedAt = undefined;
    });
    this.saveAchievements();
  }
}
