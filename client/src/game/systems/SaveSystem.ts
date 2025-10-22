import { MainScene } from '../scenes/MainScene';

export interface GameSaveData {
  timestamp: number;
  infectionLevel: number;
  currentSurvivorIndex: number;
  helpedSurvivors: number[];
  abandonedSurvivors: number[];
  playerX: number;
  playerY: number;
  gamePhase: 'intro' | 'exploring' | 'encounter' | 'ending';
  playTime: number;
}

export class SaveSystem {
  private static SAVE_KEY = 'symbiosis_lost_save';
  private static MAX_SAVE_SLOTS = 3;
  private static AUTO_SAVE_KEY = 'symbiosis_lost_autosave';

  static saveGame(scene: MainScene, slotId: number): boolean {
    try {
      const saveData: GameSaveData = {
        timestamp: Date.now(),
        infectionLevel: scene.getInfectionLevel(),
        currentSurvivorIndex: scene.getCurrentSurvivorIndex(),
        helpedSurvivors: scene.getHelpedSurvivors(),
        abandonedSurvivors: scene.getAbandonedSurvivors(),
        playerX: scene.getPlayerX(),
        playerY: scene.getPlayerY(),
        gamePhase: scene.getGamePhase(),
        playTime: scene.getPlayTime()
      };

      const key = `${this.SAVE_KEY}_slot${slotId}`;
      localStorage.setItem(key, JSON.stringify(saveData));
      
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  static loadGame(slotId: number): GameSaveData | null {
    try {
      const key = `${this.SAVE_KEY}_slot${slotId}`;
      const data = localStorage.getItem(key);
      
      if (!data) return null;
      
      return JSON.parse(data) as GameSaveData;
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }

  static autoSave(scene: MainScene): boolean {
    try {
      const saveData: GameSaveData = {
        timestamp: Date.now(),
        infectionLevel: scene.getInfectionLevel(),
        currentSurvivorIndex: scene.getCurrentSurvivorIndex(),
        helpedSurvivors: scene.getHelpedSurvivors(),
        abandonedSurvivors: scene.getAbandonedSurvivors(),
        playerX: scene.getPlayerX(),
        playerY: scene.getPlayerY(),
        gamePhase: scene.getGamePhase(),
        playTime: scene.getPlayTime()
      };

      localStorage.setItem(this.AUTO_SAVE_KEY, JSON.stringify(saveData));
      return true;
    } catch (error) {
      console.error('Failed to auto-save:', error);
      return false;
    }
  }

  static loadAutoSave(): GameSaveData | null {
    try {
      const data = localStorage.getItem(this.AUTO_SAVE_KEY);
      if (!data) return null;
      return JSON.parse(data) as GameSaveData;
    } catch (error) {
      console.error('Failed to load auto-save:', error);
      return null;
    }
  }

  static getAllSaves(): (GameSaveData | null)[] {
    const saves: (GameSaveData | null)[] = [];
    for (let i = 0; i < this.MAX_SAVE_SLOTS; i++) {
      saves.push(this.loadGame(i));
    }
    return saves;
  }

  static deleteSave(slotId: number): void {
    const key = `${this.SAVE_KEY}_slot${slotId}`;
    localStorage.removeItem(key);
  }

  static clearAllSaves(): void {
    for (let i = 0; i < this.MAX_SAVE_SLOTS; i++) {
      this.deleteSave(i);
    }
    localStorage.removeItem(this.AUTO_SAVE_KEY);
  }
}
